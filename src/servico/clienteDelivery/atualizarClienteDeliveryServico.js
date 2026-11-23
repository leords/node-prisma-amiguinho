import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CLIENTE_DELIVERY,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AtualizarClienteDeliveryServico {
  async executar({
    id,
    nome,
    telefone,
    endereco,
    numero,
    bairro,
    cidade,
    referencia,
    complemento,
    status,
  }) {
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

    const dadosAtualizacao = {}

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.CAMPO_NOME_OBRIGATORIO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'NOME_INVALIDO'
        )
      }
      dadosAtualizacao.nome = String(nome).trim().toUpperCase()
    }

    if (telefone !== undefined) {
      dadosAtualizacao.telefone = telefone ? String(telefone).trim() : null
    }

    if (endereco !== undefined) {
      dadosAtualizacao.endereco = endereco
        ? String(endereco).trim().toUpperCase()
        : null
    }

    if (numero !== undefined) {
      if (numero === null || String(numero).trim() === '') {
        dadosAtualizacao.numero = null
      } else {
        const numConvertido = Number(numero)
        dadosAtualizacao.numero = isNaN(numConvertido) ? null : numConvertido
      }
    }

    if (bairro !== undefined) {
      dadosAtualizacao.bairro = bairro ? String(bairro).trim().toUpperCase() : null
    }

    if (cidade !== undefined) {
      dadosAtualizacao.cidade = cidade ? String(cidade).trim().toUpperCase() : null
    }

    if (referencia !== undefined) {
      dadosAtualizacao.referencia = referencia
        ? String(referencia).trim().toUpperCase()
        : null
    }

    if (complemento !== undefined) {
      dadosAtualizacao.complemento = complemento
        ? String(complemento).trim().toUpperCase()
        : null
    }

    if (status !== undefined) {
      const statusFormatado = String(status).trim().toLowerCase()
      if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.STATUS_INVALIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      dadosAtualizacao.status = statusFormatado
    }

    const clienteAtualizado = await prismaCliente.clienteDelivery.update({
      where: { id: idNumero },
      data: dadosAtualizacao,
    })

    return clienteAtualizado
  }
}

export { AtualizarClienteDeliveryServico }
