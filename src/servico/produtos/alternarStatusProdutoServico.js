import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_PRODUTO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AlternarStatusProdutoServico {
  async executar({ id, status }) {
    const idNumero = Number(id)
    if (!id || isNaN(idNumero)) {
      throw new AppError(
        ERRO_MSG_PRODUTO.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const produtoExistente = await prismaCliente.produto.findUnique({
      where: { id: idNumero },
    })

    if (!produtoExistente) {
      throw new AppError(
        ERRO_MSG_PRODUTO.NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'PRODUTO_NOT_FOUND'
      )
    }

    let novoStatus

    if (status !== undefined && status !== null && String(status).trim() !== '') {
      const statusNormalizado = String(status).trim().toLowerCase()
      if (statusNormalizado !== 'ativo' && statusNormalizado !== 'inativo') {
        throw new AppError(
          ERRO_MSG_PRODUTO.STATUS_INVALIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      novoStatus = statusNormalizado
    } else {
      // Alterna o status atual se não foi explicitamente enviado
      novoStatus = produtoExistente.status === 'ativo' ? 'inativo' : 'ativo'
    }

    const produtoAtualizado = await prismaCliente.produto.update({
      where: { id: idNumero },
      data: { status: novoStatus },
    })

    return produtoAtualizado
  }
}

export { AlternarStatusProdutoServico }
