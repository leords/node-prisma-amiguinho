import prismaCliente from '../../../prisma/index.js'

class ListarManutencaoServico {
  async executar({ veiculoId, motoristaId, empresaId, dataInicio, dataFim } = {}) {
    const where = {}

    if (veiculoId) {
      const idVeiculo = Number(veiculoId)
      if (!isNaN(idVeiculo)) where.veiculoId = idVeiculo
    }

    if (motoristaId) {
      const idMotorista = Number(motoristaId)
      if (!isNaN(idMotorista)) where.motoristaId = idMotorista
    }

    if (empresaId) {
      const idEmpresa = Number(empresaId)
      if (!isNaN(idEmpresa)) where.empresaId = idEmpresa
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

    return await prismaCliente.manutencao.findMany({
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
          },
        },
        empresa: {
          select: {
            id: true,
            nome: true,
            telefone: true,
          },
        },
        manutencaoProgramada: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
      orderBy: { data: 'desc' },
    })
  }
}

export { ListarManutencaoServico }
