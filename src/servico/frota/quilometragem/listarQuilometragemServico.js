import prismaCliente from '../../../prisma/index.js'

class ListarQuilometragemServico {
  async executar({ veiculoId, motoristaId, dataInicio, dataFim } = {}) {
    const where = {}

    if (veiculoId) {
      const idVeiculo = Number(veiculoId)
      if (!isNaN(idVeiculo)) where.veiculoId = idVeiculo
    }

    if (motoristaId) {
      const idMotorista = Number(motoristaId)
      if (!isNaN(idMotorista)) where.motoristaId = idMotorista
    }

    if (dataInicio || dataFim) {
      where.data = {}
      if (dataInicio) {
        const strInicio =
          typeof dataInicio === 'string' && dataInicio.trim().length === 10
            ? `${dataInicio.trim()}T00:00:00-03:00`
            : dataInicio
        where.data.gte = new Date(strInicio)
      }
      if (dataFim) {
        const strFim =
          typeof dataFim === 'string' && dataFim.trim().length === 10
            ? `${dataFim.trim()}T23:59:59.999-03:00`
            : dataFim
        where.data.lte = new Date(strFim)
      }
    }

    const registros = await prismaCliente.quilometragem.findMany({
      where,
      include: {
        veiculo: {
          select: {
            id: true,
            placa: true,
            modelo: true,
            marca: true,
            tipo: true,
          },
        },
        motorista: {
          select: {
            id: true,
            nome: true,
            telefone: true,
          },
        },
      },
      orderBy: { data: 'desc' },
    })

    return registros.map((item) => {
      const kmInicialNum = Number(item.kmInicial)
      const kmFinalNum = Number(item.kmFinal)
      const kmPrevistoNum = item.kmPrevisto !== null ? Number(item.kmPrevisto) : null

      const kmRealizado = Number((kmFinalNum - kmInicialNum).toFixed(2))
      const kmForaRota = kmPrevistoNum !== null ? Number((kmRealizado - kmPrevistoNum).toFixed(2)) : 0
      const desvioPercentual = kmPrevistoNum && kmPrevistoNum > 0 ? Number(((kmForaRota / kmPrevistoNum) * 100).toFixed(2)) : 0

      return {
        ...item,
        kmRealizado,
        kmForaRota,
        desvioPercentual,
      }
    })
  }
}

export { ListarQuilometragemServico }
