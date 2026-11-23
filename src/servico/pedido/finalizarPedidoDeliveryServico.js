import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'

class finalizarPedidoDeliveryServico {
  async executar(uuid, status, lat, long, precisao, formaPagamentoId) {
    const resultado = await prismaCliente.$transaction(async (prisma) => {
      // 1. Lock pessimista no pedido delivery (FOR UPDATE)
      const [pedidoLock] = await prisma.$queryRaw`
        SELECT id, status, total, "formaPagamentoId" 
        FROM "PedidoDelivery"
        WHERE uuid = ${uuid}
        FOR UPDATE
      `

      if (!pedidoLock) {
        throw new AppError(
          'Pedido não encontrado',
          HTTP_STATUS_CODES.NOT_FOUND,
          'PEDIDO_NOT_FOUND'
        )
      }

      const dataUpdate = {
        status: status,
        dataEntrega: new Date(),
        latitudeEntrega: lat,
        longitudeEntrega: long,
        precisaoGps: precisao,
      }

      if (formaPagamentoId) {
        dataUpdate.formaPagamentoId = Number(formaPagamentoId)
      }

      const pedidoAlterado = await prisma.pedidoDelivery.update({
        where: {
          uuid: uuid,
        },
        data: dataUpdate,
        include: {
          formaPagamento: true,
        },
      })

      // 2. Se o pedido foi entregue com sucesso, verifica se é pagamento no BOLETO de forma idempotente
      const statusFinal = String(status || '').toLowerCase()
      if (statusFinal === 'entregue') {
        const formaPagamento = pedidoAlterado.formaPagamento
        const nomeForma = (formaPagamento?.nome || '').toUpperCase()
        const tipoForma = (formaPagamento?.tipo || '').toUpperCase()
        const ehBoleto =
          nomeForma.includes('BOLETO') || tipoForma.includes('BOLETO')

        if (ehBoleto) {
          const boletoExistente = await prisma.pagamentoBoleto.findFirst({
            where: { pedidoDeliveryId: pedidoAlterado.id },
          })

          if (!boletoExistente) {
            await prisma.pagamentoBoleto.create({
              data: {
                pedidoDeliveryId: pedidoAlterado.id,
                valor: Number(pedidoAlterado.total || 0),
                status: 'pendente',
              },
            })
          }
        }
      }

      return pedidoAlterado
    })

    return resultado
  }
}

export { finalizarPedidoDeliveryServico }
