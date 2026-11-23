import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FORMA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AtualizarFormaPagamentoServico {
  async executar({ id, nome, tipo, status }) {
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

    const dadosAtualizacao = {}

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        throw new AppError(
          ERRO_MSG_FORMA.CAMPO_NOME_OBRIGATORIO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'NOME_INVALIDO'
        )
      }
      dadosAtualizacao.nome = String(nome).trim().toUpperCase()
    }

    if (tipo !== undefined) {
      if (typeof tipo !== 'string' || !tipo.trim()) {
        throw new AppError(
          ERRO_MSG_FORMA.CAMPO_TIPO_OBRIGATORIO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'TIPO_INVALIDO'
        )
      }
      dadosAtualizacao.tipo = String(tipo).trim()
    }

    if (status !== undefined) {
      const statusFormatado = String(status).trim().toUpperCase()
      if (statusFormatado !== 'ATIVO' && statusFormatado !== 'INATIVO') {
        throw new AppError(
          ERRO_MSG_FORMA.TIPO_STATUS,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      dadosAtualizacao.status = statusFormatado
    }

    const formaAtualizada = await prismaCliente.formaPagamento.update({
      where: { id: idNumero },
      data: dadosAtualizacao,
    })

    return formaAtualizada
  }
}

export { AtualizarFormaPagamentoServico }
