import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'
import { estornoEstoqueServico } from '../estoque/estornoEstoqueServico.js'

class CancelarPedidoServico {
  async executar(uuid, setor) {
    try {
      // SETOR EXTERNO
      if (setor === 'externo') {
        await prismaCliente.$transaction(async (tx) => {
          // Lock pessimista para impedir cancelamento concorrente duplo
          const [validarPedido] = await tx.$queryRaw`
            SELECT id, status FROM "PedidoExterno"
            WHERE uuid = ${uuid}
            FOR UPDATE
          `

          if (!validarPedido) {
            throw new AppError(
              'Pedido não encontrado',
              HTTP_STATUS_CODES.NOT_FOUND,
              'PEDIDO_NOT_FOUND'
            )
          }

          if (validarPedido.status === 'cancelado') {
            throw new AppError(
              'Este pedido já está cancelado',
              HTTP_STATUS_CODES.BAD_REQUEST,
              'PEDIDO_JA_CANCELADO'
            )
          }

          await tx.pedidoExterno.update({
            where: { uuid: uuid },
            data: { status: 'cancelado' },
          })

          const servico = new estornoEstoqueServico()
          await servico.executar(validarPedido.id, tx, 'externo')
        })

        return {
          mensagem: 'Pedido cancelado com sucesso',
        }
      }

      // SETOR DELIVERY
      else if (setor === 'delivery') {
        await prismaCliente.$transaction(async (tx) => {
          // Lock pessimista para impedir cancelamento concorrente duplo
          const [validarPedido] = await tx.$queryRaw`
            SELECT id, status FROM "PedidoDelivery"
            WHERE uuid = ${uuid}
            FOR UPDATE
          `

          if (!validarPedido) {
            throw new AppError(
              'Pedido não encontrado',
              HTTP_STATUS_CODES.NOT_FOUND,
              'PEDIDO_NOT_FOUND'
            )
          }

          if (validarPedido.status === 'cancelado') {
            throw new AppError(
              'Este pedido já está cancelado',
              HTTP_STATUS_CODES.BAD_REQUEST,
              'PEDIDO_JA_CANCELADO'
            )
          }

          await tx.pedidoDelivery.update({
            where: { uuid: uuid },
            data: { status: 'cancelado' },
          })

          const servico = new estornoEstoqueServico()
          await servico.executar(validarPedido.id, tx, 'delivery')
        })

        return {
          mensagem: 'Pedido cancelado com sucesso',
        }
      }

      // SETOR BALCAO
      else if (setor === 'balcao') {
        await prismaCliente.$transaction(async (tx) => {
          // Lock pessimista para impedir cancelamento concorrente duplo
          const [validarPedido] = await tx.$queryRaw`
            SELECT id, status FROM "PedidoBalcao"
            WHERE uuid = ${uuid}
            FOR UPDATE
          `

          if (!validarPedido) {
            throw new AppError(
              'Pedido não encontrado',
              HTTP_STATUS_CODES.NOT_FOUND,
              'PEDIDO_NOT_FOUND'
            )
          }

          if (validarPedido.status === 'cancelado') {
            throw new AppError(
              'Este pedido já está cancelado',
              HTTP_STATUS_CODES.BAD_REQUEST,
              'PEDIDO_JA_CANCELADO'
            )
          }

          await tx.pedidoBalcao.update({
            where: { uuid: uuid },
            data: { status: 'cancelado' },
          })

          const servico = new estornoEstoqueServico()
          await servico.executar(validarPedido.id, tx, 'balcao')
        })

        return {
          mensagem: 'Pedido cancelado com sucesso',
        }
      }

      throw new AppError(
        'Setor inválido',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'SETOR_INVALIDO'
      )
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { CancelarPedidoServico }
