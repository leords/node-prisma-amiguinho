import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_PEDIDOS,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { estornoEstoqueServico } from '../estoque/estornoEstoqueServico.js'

class DevolverPedidoExternoServico {
  async executar({ identificador }) {
    if (!identificador) {
      throw new AppError(
        'Identificador do pedido é obrigatório',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_AUSENTE'
      )
    }

    const isNumero = !isNaN(Number(identificador))
    const idWhere = isNumero ? Number(identificador) : null
    const uuidWhere = !isNumero ? String(identificador) : null

    return await prismaCliente.$transaction(async (tx) => {
      // 1. Lock pessimista no pedido externo (FOR UPDATE) para serializar devoluções concorrentes
      const [pedidoLock] = isNumero
        ? await tx.$queryRaw`
            SELECT id, status FROM "PedidoExterno"
            WHERE id = ${idWhere}
            FOR UPDATE
          `
        : await tx.$queryRaw`
            SELECT id, status FROM "PedidoExterno"
            WHERE uuid = ${uuidWhere}
            FOR UPDATE
          `

      if (!pedidoLock) {
        throw new AppError(
          ERRO_MSG_PEDIDOS.NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'PEDIDO_NOT_FOUND'
        )
      }

      const statusAtual = String(pedidoLock.status || '').toLowerCase()
      if (statusAtual === 'devolvido') {
        throw new AppError(
          ERRO_MSG_PEDIDOS.JA_DEVOLVIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'PEDIDO_JA_DEVOLVIDO'
        )
      }

      if (statusAtual === 'cancelado') {
        throw new AppError(
          ERRO_MSG_PEDIDOS.JA_CANCELADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'PEDIDO_JA_CANCELADO'
        )
      }

      // 2. Atualiza o status do pedido para 'devolvido'
      const pedidoAtualizado = await tx.pedidoExterno.update({
        where: { id: pedidoLock.id },
        data: {
          status: 'devolvido',
        },
        include: {
          cliente: true,
          formaPagamento: true,
          itens: {
            include: {
              produto: true,
            },
          },
        },
      })

      // 3. Realiza o estorno de estoque dos produtos do pedido
      const estornoServico = new estornoEstoqueServico()
      await estornoServico.executar(pedidoLock.id, tx, 'externo')

      // 4. Se houver pendências financeiras vinculadas (ex: VALE), cancela para não cobrar
      await tx.pendencia.updateMany({
        where: {
          pedidoId: pedidoLock.id,
          status: { not: 'cancelada' },
        },
        data: {
          status: 'cancelada',
        },
      })

      return pedidoAtualizado
    })
  }
}

export { DevolverPedidoExternoServico }
