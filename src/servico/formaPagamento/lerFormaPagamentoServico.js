import prismaCliente from '../../prisma/index.js'

class LerFormaPagamentoServico {
  async balcao(status = 'ATIVO') {
    try {
      const statusFiltro = status
        ? { in: [String(status).toUpperCase(), String(status).toLowerCase()] }
        : { in: ['ATIVO', 'ativo'] }

      const formas = await prismaCliente.formaPagamento.findMany({
        where: {
          status: statusFiltro,
          tipo: {
            in: ['BALCÃO', 'VENDAS', 'balcao', 'vendas'],
          },
          nome: {
            notIn: ['BOLETO', 'VALE', 'CHEQUE'],
          },
        },
        orderBy: {
          id: 'asc',
        },
      })

      return formas
    } catch (error) {
      throw error
    }
  }

  async externa(status = 'ATIVO') {
    try {
      const statusFiltro = status
        ? { in: [String(status).toUpperCase(), String(status).toLowerCase()] }
        : { in: ['ATIVO', 'ativo'] }

      const formas = await prismaCliente.formaPagamento.findMany({
        where: {
          status: statusFiltro,
          tipo: {
            in: ['VENDAS', 'vendas', 'externa', 'EXTERNA'],
          },
        },
        orderBy: {
          id: 'asc',
        },
      })

      return formas
    } catch (error) {
      throw error
    }
  }
}

export { LerFormaPagamentoServico }
