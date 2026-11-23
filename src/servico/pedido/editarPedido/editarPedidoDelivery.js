import { HTTP_STATUS_CODES } from '../../../config/httpStatusCodes.js'
import { AppError } from '../../../error/appError.js'
import prismaCliente from '../../../prisma/index.js'

class EditarPedidoDelivery {
  async executar(uuid, formaPagamentoId, dados) {
    try {
      const idForma = Number(formaPagamentoId)
      if (isNaN(idForma)) {
        throw new AppError(
          'Forma de pagamento inválida',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'FORMA_PAGAMENTO_INVALIDA'
        )
      }

      const formaExistente = await prismaCliente.formaPagamento.findUnique({
        where: { id: idForma },
      })

      if (!formaExistente) {
        throw new AppError(
          'Forma de pagamento não encontrada',
          HTTP_STATUS_CODES.NOT_FOUND,
          'EDITAR_PEDIDO_NOT_FOUND'
        )
      }

      return await prismaCliente.$transaction(async (prisma) => {
        // 1. Lock pessimista no pedido delivery (FOR UPDATE)
        const [pedidoLock] = await prisma.$queryRaw`
          SELECT id, status 
          FROM "PedidoDelivery"
          WHERE uuid = ${uuid}
          FOR UPDATE
        `

        if (!pedidoLock) {
          throw new AppError(
            'Pedido delivery não encontrado',
            HTTP_STATUS_CODES.NOT_FOUND,
            'EDITAR_PEDIDO_NOT_FOUND'
          )
        }

        const statusPedido = String(pedidoLock.status || '').toLowerCase()
        if (
          statusPedido === 'cancelado' ||
          statusPedido === 'entregue' ||
          statusPedido === 'finalizado'
        ) {
          throw new AppError(
            `Não é possível editar um pedido delivery com status ${statusPedido}`,
            HTTP_STATUS_CODES.BAD_REQUEST,
            'PEDIDO_STATUS_INVALIDO'
          )
        }

        // 2. Se houver novos itens informados, recalcula e atualiza
        if (dados && dados.length > 0) {
          const itensFormatados = dados.map((item) => {
            const qtd = Number(item.quantidade)
            const vlr = Number(item.valorUnit)
            return {
              produtoId: Number(item.produtoId),
              quantidade: qtd,
              valorUnit: vlr,
              valorTotal: qtd * vlr,
            }
          })

          const total = itensFormatados.reduce(
            (acc, item) => acc + item.valorTotal,
            0
          )

          return await prisma.pedidoDelivery.update({
            where: { uuid: uuid },
            data: {
              total: Number(total.toFixed(2)),
              formaPagamentoId: idForma,
              itens: {
                deleteMany: {},
                createMany: {
                  data: itensFormatados,
                },
              },
            },
            include: {
              itens: {
                include: {
                  produto: true,
                },
              },
              formaPagamento: true,
              cliente: true,
            },
          })
        }

        // 3. Alterando apenas forma de pagamento
        return await prisma.pedidoDelivery.update({
          where: { uuid: uuid },
          data: {
            formaPagamentoId: idForma,
          },
          include: {
            itens: {
              include: {
                produto: true,
              },
            },
            formaPagamento: true,
            cliente: true,
          },
        })
      })
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { EditarPedidoDelivery }
