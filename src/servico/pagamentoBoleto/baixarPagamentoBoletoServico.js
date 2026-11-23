import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_BOLETO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class BaixarPagamentoBoletoServico {
  async executar({ id, usuarioId, observacao, dataPagamento }) {
    const boletoId = Number(id)

    if (isNaN(boletoId)) {
      throw new AppError(
        ERRO_MSG_BOLETO.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      // 1. Lock pessimista no boleto (FOR UPDATE)
      const [boletoLock] = await prisma.$queryRaw`
        SELECT id, status, observacao 
        FROM pagamentos_boletos
        WHERE id = ${boletoId}
        FOR UPDATE
      `

      if (!boletoLock) {
        throw new AppError(
          ERRO_MSG_BOLETO.NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'BOLETO_NOT_FOUND'
        )
      }

      if (boletoLock.status === 'pago') {
        throw new AppError(
          ERRO_MSG_BOLETO.JA_PAGO,
          HTTP_STATUS_CODES.CONFLICT,
          'BOLETO_JA_PAGO'
        )
      }

      if (boletoLock.status === 'cancelado') {
        throw new AppError(
          ERRO_MSG_BOLETO.JA_CANCELADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'BOLETO_CANCELADO'
        )
      }

      const boletoAtualizado = await prisma.pagamentoBoleto.update({
        where: { id: boletoId },
        data: {
          status: 'pago',
          dataPagamento: dataPagamento ? new Date(dataPagamento) : new Date(),
          usuarioBaixaId: usuarioId ? Number(usuarioId) : null,
          observacao: observacao ? String(observacao).trim() : boletoLock.observacao,
        },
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
      })

      return boletoAtualizado
    })
  }
}

export { BaixarPagamentoBoletoServico }
