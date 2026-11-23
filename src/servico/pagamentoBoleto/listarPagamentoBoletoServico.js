import prismaCliente from '../../prisma/index.js'

class ListarPagamentoBoletoServico {
  async executar({ status, setor, dataInicio, dataFim, termo } = {}) {
    const where = {}

    // Filtro por status
    if (status) {
      where.status = String(status).toLowerCase()
    }

    // Filtro por setor (delivery ou externo)
    if (setor) {
      const setorFormatado = String(setor).toLowerCase()
      if (setorFormatado === 'delivery') {
        where.pedidoDeliveryId = { not: null }
      } else if (setorFormatado === 'externo') {
        where.pedidoExternoId = { not: null }
      }
    }

    // Filtro por período de criação
    if (dataInicio || dataFim) {
      where.criadoEm = {}
      if (dataInicio) {
        where.criadoEm.gte = new Date(dataInicio)
      }
      if (dataFim) {
        const dataFinal = new Date(dataFim)
        dataFinal.setHours(23, 59, 59, 999)
        where.criadoEm.lte = dataFinal
      }
    }

    const boletos = await prismaCliente.pagamentoBoleto.findMany({
      where,
      include: {
        pedidoDelivery: {
          include: {
            cliente: true,
            formaPagamento: true,
          },
        },
        pedidoExterno: {
          include: {
            cliente: true,
            formaPagamento: true,
            carga: true,
          },
        },
        usuarioBaixa: {
          select: {
            id: true,
            nome: true,
            usuario: true,
          },
        },
      },
      orderBy: {
        criadoEm: 'desc',
      },
    })

    // Filtro em memória se houver termo de busca (cliente ou vendedor)
    if (termo) {
      const termoLimpo = String(termo).toLowerCase().trim()
      return boletos.filter((b) => {
        const clienteDelivery = b.pedidoDelivery?.cliente?.nome?.toLowerCase() || ''
        const clienteExterno = b.pedidoExterno?.cliente?.nome?.toLowerCase() || ''
        const vendedorDelivery = b.pedidoDelivery?.vendedor?.toLowerCase() || ''
        const vendedorExterno = b.pedidoExterno?.vendedor?.toLowerCase() || ''

        return (
          clienteDelivery.includes(termoLimpo) ||
          clienteExterno.includes(termoLimpo) ||
          vendedorDelivery.includes(termoLimpo) ||
          vendedorExterno.includes(termoLimpo)
        )
      })
    }

    return boletos
  }
}

export { ListarPagamentoBoletoServico }
