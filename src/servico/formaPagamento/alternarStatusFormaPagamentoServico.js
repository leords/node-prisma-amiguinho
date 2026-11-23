import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FORMA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AlternarStatusFormaPagamentoServico {
  async executar({ id, status }) {
    const idNumero = Number(id)
    if (!id || isNaN(idNumero)) {
      throw new AppError(
        ERRO_MSG_FORMA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const formaExistente = await prismaCliente.formaPagamento.findUnique({
      where: { id: idNumero },
    })

    if (!formaExistente) {
      throw new AppError(
        ERRO_MSG_FORMA.NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'FORMA_NOT_FOUND'
      )
    }

    let novoStatus

    if (status !== undefined && status !== null && String(status).trim() !== '') {
      const statusNormalizado = String(status).trim().toUpperCase()
      if (statusNormalizado !== 'ATIVO' && statusNormalizado !== 'INATIVO') {
        throw new AppError(
          ERRO_MSG_FORMA.TIPO_STATUS,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      novoStatus = statusNormalizado
    } else {
      // Inverte o status atual preservando integridade física
      novoStatus =
        String(formaExistente.status).toUpperCase() === 'ATIVO'
          ? 'INATIVO'
          : 'ATIVO'
    }

    const formaAtualizada = await prismaCliente.formaPagamento.update({
      where: { id: idNumero },
      data: { status: novoStatus },
    })

    return {
      id: formaAtualizada.id,
      status: formaAtualizada.status,
    }
  }
}

export { AlternarStatusFormaPagamentoServico }
