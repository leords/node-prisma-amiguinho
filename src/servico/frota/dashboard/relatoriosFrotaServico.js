import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import { HTTP_STATUS_CODES } from '../../../config/httpStatusCodes.js'

class RelatoriosFrotaServico {
  async executar({ tipoRelatorio, dataInicio, dataFim, veiculoId, formato = 'json' }) {
    if (!tipoRelatorio) {
      throw new AppError(
        'Tipo de relatório obrigatório',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_RELATORIO_OBRIGATORIO'
      )
    }

    const tipo = String(tipoRelatorio).trim().toUpperCase()
    const idVeiculo = veiculoId ? Number(veiculoId) : null

    const whereData = {}
    if (dataInicio || dataFim) {
      if (dataInicio) whereData.gte = new Date(`${dataInicio}T00:00:00-03:00`)
      if (dataFim) whereData.lte = new Date(`${dataFim}T23:59:59.999-03:00`)
    }

    let dados = []
    let colunas = []

    switch (tipo) {
      case 'CUSTOS_POR_VEICULO':
        dados = await this.#relatorioCustosPorVeiculo(whereData, idVeiculo)
        colunas = ['Placa', 'Modelo', 'KM Rodados', 'Custo Combustivel', 'Custo Manutencao', 'Custo Total', 'Custo Por KM']
        break

      case 'ABASTECIMENTOS':
        dados = await this.#relatorioAbastecimentos(whereData, idVeiculo)
        colunas = ['Data', 'Placa', 'Motorista', 'Combustivel', 'Litros', 'Preco Litro', 'Valor Total', 'KM', 'Posto']
        break

      case 'MANUTENCOES':
        dados = await this.#relatorioManutencoes(whereData, idVeiculo)
        colunas = ['Data', 'Placa', 'Tipo', 'Descricao', 'Empresa', 'KM', 'Valor']
        break

      case 'KM_RODADOS':
        dados = await this.#relatorioKmRodados(whereData, idVeiculo)
        colunas = ['Data', 'Placa', 'Motorista', 'Rota', 'KM Inicial', 'KM Final', 'KM Realizado', 'KM Previsto', 'Desvio Percentual']
        break

      case 'CUSTOS_INTERNOS':
        dados = await this.#relatorioCustosInternos(whereData)
        colunas = ['Data', 'Categoria', 'Descricao', 'Valor', 'Usuario Responsavel']
        break

      case 'COMODATOS_ABERTOS':
        dados = await this.#relatorioComodatosAbertos()
        colunas = ['Contrato ID', 'Cliente', 'CNPJ', 'Cidade', 'Itens e Saldos', 'Valor Total Referencia']
        break

      case 'VENCIMENTOS':
        dados = await this.#relatorioVencimentos(idVeiculo)
        colunas = ['Nome', 'Tipo', 'Data Vencimento', 'Restam Dias', 'Status', 'Veiculo Vinculado', 'Responsavel']
        break

      case 'HISTORICO_GERAL_VEICULO':
        dados = await this.#relatorioHistoricoGeralVeiculo(idVeiculo)
        colunas = ['Veiculo', 'Placa', 'KM Atual', 'Status', 'Total Abastecimentos', 'Total Manutencoes', 'Total Rotas']
        break

      default:
        throw new AppError(
          `Tipo de relatório inválido: ${tipoRelatorio}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'RELATORIO_INVALIDO'
        )
    }

    if (String(formato).toLowerCase() === 'csv') {
      const csv = this.#converterParaCsv(colunas, dados)
      return { formato: 'csv', conteudo: csv, nomeArquivo: `${tipo.toLowerCase()}_${Date.now()}.csv` }
    }

    return { formato: 'json', tipo, totalRegistros: dados.length, dados }
  }

  async #relatorioCustosPorVeiculo(whereData, veiculoId) {
    const veiculos = await prismaCliente.veiculo.findMany({
      where: veiculoId ? { id: veiculoId } : {},
      include: {
        quilometragens: { where: Object.keys(whereData).length ? { data: whereData } : {} },
        abastecimentos: { where: Object.keys(whereData).length ? { data: whereData } : {} },
        manutencoes: { where: Object.keys(whereData).length ? { data: whereData } : {} },
      },
    })

    return veiculos.map((v) => {
      const kmRodados = v.quilometragens.reduce((acc, q) => acc + (Number(q.kmFinal) - Number(q.kmInicial)), 0)
      const custoCombustivel = v.abastecimentos.reduce((acc, a) => acc + Number(a.valorTotal), 0)
      const custoManutencao = v.manutencoes.reduce((acc, m) => acc + Number(m.valor), 0)
      const custoTotal = custoCombustivel + custoManutencao
      const custoPorKm = kmRodados > 0 ? custoTotal / kmRodados : 0

      return {
        Placa: v.placa,
        Modelo: `${v.marca} ${v.modelo}`,
        'KM Rodados': Number(kmRodados.toFixed(2)),
        'Custo Combustivel': Number(custoCombustivel.toFixed(2)),
        'Custo Manutencao': Number(custoManutencao.toFixed(2)),
        'Custo Total': Number(custoTotal.toFixed(2)),
        'Custo Por KM': Number(custoPorKm.toFixed(3)),
      }
    })
  }

  async #relatorioAbastecimentos(whereData, veiculoId) {
    const filtro = {
      ...(Object.keys(whereData).length ? { data: whereData } : {}),
      ...(veiculoId ? { veiculoId } : {}),
    }

    const abastecimentos = await prismaCliente.abastecimento.findMany({
      where: filtro,
      include: {
        veiculo: { select: { placa: true } },
        motorista: { select: { nome: true } },
      },
      orderBy: { data: 'desc' },
    })

    return abastecimentos.map((a) => ({
      Data: a.data.toISOString().split('T')[0],
      Placa: a.veiculo.placa,
      Motorista: a.motorista ? a.motorista.nome : 'Não informado',
      Combustivel: a.combustivel,
      Litros: Number(a.litros),
      'Preco Litro': Number(a.precoLitro),
      'Valor Total': Number(a.valorTotal),
      KM: a.km ? Number(a.km) : 'N/I',
      Posto: a.posto || 'N/I',
    }))
  }

  async #relatorioManutencoes(whereData, veiculoId) {
    const filtro = {
      ...(Object.keys(whereData).length ? { data: whereData } : {}),
      ...(veiculoId ? { veiculoId } : {}),
    }

    const manutencoes = await prismaCliente.manutencao.findMany({
      where: filtro,
      include: {
        veiculo: { select: { placa: true } },
        empresa: { select: { nome: true } },
      },
      orderBy: { data: 'desc' },
    })

    return manutencoes.map((m) => ({
      Data: m.data.toISOString().split('T')[0],
      Placa: m.veiculo.placa,
      Tipo: m.manutencaoProgramadaId ? 'Preventiva Programada' : 'Corretiva',
      Descricao: m.descricao,
      Empresa: m.empresa ? m.empresa.nome : 'Interna / Não informada',
      KM: Number(m.km),
      Valor: Number(m.valor),
    }))
  }

  async #relatorioKmRodados(whereData, veiculoId) {
    const filtro = {
      ...(Object.keys(whereData).length ? { data: whereData } : {}),
      ...(veiculoId ? { veiculoId } : {}),
    }

    const rotas = await prismaCliente.quilometragem.findMany({
      where: filtro,
      include: {
        veiculo: { select: { placa: true } },
        motorista: { select: { nome: true } },
      },
      orderBy: { data: 'desc' },
    })

    return rotas.map((r) => {
      const kmInicialNum = Number(r.kmInicial)
      const kmFinalNum = Number(r.kmFinal)
      const kmPrevistoNum = r.kmPrevisto ? Number(r.kmPrevisto) : null
      const kmRealizado = Number((kmFinalNum - kmInicialNum).toFixed(2))
      const kmForaRota = kmPrevistoNum ? Number((kmRealizado - kmPrevistoNum).toFixed(2)) : 0
      const desvioPercentual = kmPrevistoNum && kmPrevistoNum > 0 ? Number(((kmForaRota / kmPrevistoNum) * 100).toFixed(2)) : 0

      return {
        Data: r.data.toISOString().split('T')[0],
        Placa: r.veiculo.placa,
        Motorista: r.motorista.nome,
        Rota: r.rota,
        'KM Inicial': kmInicialNum,
        'KM Final': kmFinalNum,
        'KM Realizado': kmRealizado,
        'KM Previsto': kmPrevistoNum || 'N/I',
        'Desvio Percentual': `${desvioPercentual}%`,
      }
    })
  }

  async #relatorioCustosInternos(whereData) {
    const filtro = {
      status: 'ATIVO',
      ...(Object.keys(whereData).length ? { data: whereData } : {}),
    }

    const custos = await prismaCliente.custoInterno.findMany({
      where: filtro,
      include: { usuario: { select: { nome: true } } },
      orderBy: { data: 'desc' },
    })

    return custos.map((c) => ({
      Data: c.data.toISOString().split('T')[0],
      Categoria: c.categoria,
      Descricao: c.descricao,
      Valor: Number(c.valor),
      'Usuario Responsavel': c.usuario?.nome || 'N/I',
    }))
  }

  async #relatorioComodatosAbertos() {
    const comodatos = await prismaCliente.comodato.findMany({
      where: { status: 'ABERTO' },
      include: {
        cliente: true,
        movimentos: { include: { equipamento: true } },
      },
      orderBy: { criadoEm: 'desc' },
    })

    return comodatos.map((c) => {
      const mapa = new Map()
      for (const mov of c.movimentos) {
        if (!mapa.has(mov.equipamentoId)) {
          mapa.set(mov.equipamentoId, {
            nome: mov.equipamento.nome,
            valorRef: mov.equipamento.valorReferencia ? Number(mov.equipamento.valorReferencia) : 0,
            saldo: 0,
          })
        }
        const item = mapa.get(mov.equipamentoId)
        item.saldo += mov.tipo === 'ENTRADA' ? mov.quantidade : -mov.quantidade
      }

      const itens = Array.from(mapa.values()).filter((i) => i.saldo > 0)
      const resumoItens = itens.map((i) => `${i.saldo}x ${i.nome}`).join(' | ')
      const valorTotal = itens.reduce((acc, i) => acc + (i.saldo * i.valorRef), 0)

      return {
        'Contrato ID': c.id,
        Cliente: c.cliente.nome,
        CNPJ: c.cliente.cnpj,
        Cidade: c.cliente.cidade || 'N/I',
        'Itens e Saldos': resumoItens || 'Sem itens em saldo',
        'Valor Total Referencia': Number(valorTotal.toFixed(2)),
      }
    })
  }

  async #relatorioVencimentos(veiculoId) {
    const filtro = {
      ativo: true,
      ...(veiculoId ? { veiculoId } : {}),
    }

    const vencimentos = await prismaCliente.vencimento.findMany({
      where: filtro,
      include: { veiculo: { select: { placa: true } } },
      orderBy: { dataVencimento: 'asc' },
    })

    const hoje = new Date()

    return vencimentos.map((v) => {
      const diffMs = new Date(v.dataVencimento).getTime() - hoje.getTime()
      const restamDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
      let status = 'EM_DIA'
      if (restamDias <= 0) status = 'VENCIDO'
      else if (restamDias <= 7) status = 'PROXIMO'

      return {
        Nome: v.nome,
        Tipo: v.tipo,
        'Data Vencimento': v.dataVencimento.toISOString().split('T')[0],
        'Restam Dias': restamDias,
        Status: status,
        'Veiculo Vinculado': v.veiculo ? v.veiculo.placa : 'Geral',
        Responsavel: v.responsavel || 'Não informado',
      }
    })
  }

  async #relatorioHistoricoGeralVeiculo(veiculoId) {
    if (!veiculoId) {
      throw new AppError(
        'Informe o ID do veículo para o Histórico Geral',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'VEICULO_ID_OBRIGATORIO'
      )
    }

    const veiculo = await prismaCliente.veiculo.findUnique({
      where: { id: veiculoId },
      include: {
        _count: {
          select: {
            quilometragens: true,
            abastecimentos: true,
            manutencoes: true,
          },
        },
      },
    })

    if (!veiculo) {
      throw new AppError(
        'Veículo não encontrado',
        HTTP_STATUS_CODES.NOT_FOUND,
        'VEICULO_NOT_FOUND'
      )
    }

    return [
      {
        Veiculo: `${veiculo.marca} ${veiculo.modelo}`,
        Placa: veiculo.placa,
        'KM Atual': Number(veiculo.kmAtual),
        Status: veiculo.situacao,
        'Total Abastecimentos': veiculo._count.abastecimentos,
        'Total Manutencoes': veiculo._count.manutencoes,
        'Total Rotas': veiculo._count.quilometragens,
      },
    ]
  }

  #converterParaCsv(colunas, dados) {
    if (!dados || dados.length === 0) {
      return colunas.join(';')
    }

    const linhas = []
    linhas.push(colunas.join(';'))

    for (const item of dados) {
      const valores = colunas.map((col) => {
        let val = item[col] !== undefined && item[col] !== null ? String(item[col]) : ''
        // Escapa aspas e ponto e vírgula
        if (val.includes(';') || val.includes('"') || val.includes('\n')) {
          val = `"${val.replace(/"/g, '""')}"`
        }
        return val
      })
      linhas.push(valores.join(';'))
    }

    return linhas.join('\r\n')
  }
}

export { RelatoriosFrotaServico }
