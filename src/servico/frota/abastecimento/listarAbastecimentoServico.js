import prismaCliente from '../../../prisma/index.js'

class ListarAbastecimentoServico {
  async executar({ veiculoId, motoristaId, combustivel, dataInicio, dataFim } = {}) {
    const where = {}

    if (veiculoId) {
      const idVeiculo = Number(veiculoId)
      if (!isNaN(idVeiculo)) where.veiculoId = idVeiculo
    }

    if (motoristaId) {
      const idMotorista = Number(motoristaId)
      if (!isNaN(idMotorista)) where.motoristaId = idMotorista
    }

    if (combustivel) {
      where.combustivel = combustivel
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

    return await prismaCliente.abastecimento.findMany({
      where,
      include: {
        veiculo: {
          select: {
            id: true,
            placa: true,
            modelo: true,
            marca: true,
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
  }
}

export { ListarAbastecimentoServico }
