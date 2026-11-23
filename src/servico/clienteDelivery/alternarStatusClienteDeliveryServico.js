import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CLIENTE_DELIVERY,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AlternarStatusClienteDeliveryServico {
  async executar({ id, status }) {
    const idNumero = Number(id)
    if (!id || isNaN(idNumero)) {
      throw new AppError(
        ERRO_MSG_CLIENTE_DELIVERY.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const clienteExistente = await prismaCliente.clienteDelivery.findUnique({
      where: { id: idNumero },
    })

    if (!clienteExistente) {
      throw new AppError(
        ERRO_MSG_CLIENTE_DELIVERY.NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'CLIENTE_NOT_FOUND'
      )
    }

    let novoStatus

    if (status !== undefined && status !== null && String(status).trim() !== '') {
      const statusNormalizado = String(status).trim().toLowerCase()
      if (statusNormalizado !== 'ativo' && statusNormalizado !== 'inativo') {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.STATUS_INVALIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      novoStatus = statusNormalizado
    } else {
      // Inverte o status atual caso não informado
      novoStatus = clienteExistente.status === 'ativo' ? 'inativo' : 'ativo'
    }

    const clienteAtualizado = await prismaCliente.clienteDelivery.update({
      where: { id: idNumero },
      data: { status: novoStatus },
    })

    return clienteAtualizado
  }
}

export { AlternarStatusClienteDeliveryServico }
