import prismaCliente from '../../../prisma/index.js'

class DashboardFrotaServico {
  async executar({ dataInicio, dataFim, veiculoId } = {}) {
    // 1. Define período atual (padrão: últimos 30 dias se não informado)
    const fimAtual = dataFim ? new Date(`${dataFim}T23:59:59.999-03:00`) : new Date()
    const inicioAtual = dataInicio
      ? new Date(`${dataInicio}T00:00:00-03:00`)
      : new Date(fimAtual.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Período anterior equivalente para cálculo de variações
    const duracaoMs = fimAtual.getTime() - inicioAtual.getTime()
    const fimAnterior = new Date(inicioAtual.getTime() - 1)
    const inicioAnterior = new Date(fimAnterior.getTime() - duracaoMs)

    const idVeiculo = veiculoId ? Number(veiculoId) : null

    // 2. Calcula métricas do período atual e anterior
    const metricasAtual = await this.#calcularMetricasPeriodo(inicioAtual, fimAtual, idVeiculo)
    const metricasAnterior = await this.#calcularMetricasPeriodo(inicioAnterior, fimAnterior, idVeiculo)

    // 3. Variações percentuais
    const variacoes = {
      kmRodados: this.#calcularVariacao(metricasAtual.kmRodados, metricasAnterior.kmRodados),
      custoCombustivel: this.#calcularVariacao(metricasAtual.custoCombustivel, metricasAnterior.custoCombustivel),
      custoManutencao: this.#calcularVariacao(metricasAtual.custoManutencaoTotal, metricasAnterior.custoManutencaoTotal),
      custoTotalFrota: this.#calcularVariacao(metricasAtual.custoTotalFrota, metricasAnterior.custoTotalFrota),
      custoPorKm: this.#calcularVariacao(metricasAtual.custoPorKm, metricasAnterior.custoPorKm),
    }

    // 4. Resumo de Alertas Pendentes
    const alertasPendentes = await prismaCliente.alerta.groupBy({
      by: ['severidade'],
      where: { status: 'PENDENTE' },
      _count: { id: true },
    })

    const contagemAlertas = { ALTA: 0, MEDIA: 0, BAIXA: 0, TOTAL: 0 }
    alertasPendentes.forEach((a) => {
      contagemAlertas[a.severidade] = a._count.id
      contagemAlertas.TOTAL += a._count.id
    })

    return {
      periodo: {
        inicio: inicioAtual.toISOString(),
        fim: fimAtual.toISOString(),
      },
      periodoAnterior: {
        inicio: inicioAnterior.toISOString(),
        fim: fimAnterior.toISOString(),
      },
      metricas: metricasAtual,
      metricasAnterior,
      variacoes,
      alertas: contagemAlertas,
    }
  }

  async #calcularMetricasPeriodo(inicio, fim, veiculoId) {
    const whereData = { gte: inicio, lte: fim }
    const filtroVeiculo = veiculoId ? { veiculoId } : {}

    // A. Quilometragens
    const rotas = await prismaCliente.quilometragem.findMany({
      where: {
        data: whereData,
        ...filtroVeiculo,
      },
      select: { kmInicial: true, kmFinal: true },
    })

    const kmRodados = rotas.reduce((acc, r) => acc + (Number(r.kmFinal) - Number(r.kmInicial)), 0)

    // B. Abastecimentos
    const abastecimentos = await prismaCliente.abastecimento.findMany({
      where: {
        data: whereData,
        ...filtroVeiculo,
      },
      select: { valorTotal: true, litros: true },
    })

    const custoCombustivel = abastecimentos.reduce((acc, a) => acc + Number(a.valorTotal), 0)
    const litrosCombustivel = abastecimentos.reduce((acc, a) => acc + Number(a.litros), 0)
    const mediaConsumoKmL = litrosCombustivel > 0 ? kmRodados / litrosCombustivel : 0

    // C. Manutenções Corretivas e Periódicas
    const manutencoes = await prismaCliente.manutencao.findMany({
      where: {
        data: whereData,
        ...filtroVeiculo,
      },
      select: { valor: true, manutencaoProgramadaId: true },
    })

    let custoCorretivas = 0
    let custoPeriodicas = 0

    manutencoes.forEach((m) => {
      const v = Number(m.valor)
      if (m.manutencaoProgramadaId) {
        custoPeriodicas += v
      } else {
        custoCorretivas += v
      }
    })

    const custoManutencaoTotal = custoCorretivas + custoPeriodicas
    const custoTotalFrota = custoCombustivel + custoManutencaoTotal
    const custoPorKm = kmRodados > 0 ? custoTotalFrota / kmRodados : 0

    return {
      kmRodados: Number(kmRodados.toFixed(2)),
      litrosCombustivel: Number(litrosCombustivel.toFixed(2)),
      custoCombustivel: Number(custoCombustivel.toFixed(2)),
      mediaConsumoKmL: Number(mediaConsumoKmL.toFixed(2)),
      custoManutencaoCorretiva: Number(custoCorretivas.toFixed(2)),
      custoManutencaoPeriodica: Number(custoPeriodicas.toFixed(2)),
      custoManutencaoTotal: Number(custoManutencaoTotal.toFixed(2)),
      custoTotalFrota: Number(custoTotalFrota.toFixed(2)),
      custoPorKm: Number(custoPorKm.toFixed(3)),
      quantidadeRotas: rotas.length,
      quantidadeAbastecimentos: abastecimentos.length,
      quantidadeManutencoes: manutencoes.length,
    }
  }

  #calcularVariacao(atual, anterior) {
    if (!anterior || anterior === 0) {
      return atual > 0 ? 100 : 0
    }
    const diff = ((atual - anterior) / anterior) * 100
    return Number(diff.toFixed(2))
  }
}

export { DashboardFrotaServico }
