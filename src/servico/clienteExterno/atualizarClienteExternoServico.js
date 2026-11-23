import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CLIENTE_EXTERNO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AtualizarClienteExternoServico {
  async executar({
    id,
    nome,
    cnpj,
    cidade,
    endereco,
    telefone,
    vendedor,
    atendimento,
    frequencia,
    status,
  }) {
    const idNumero = Number(id)
    if (!id || isNaN(idNumero)) {
      throw new AppError(
        ERRO_MSG_CLIENTE_EXTERNO.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const clienteExistente = await prismaCliente.clienteExterno.findUnique({
      where: { id: idNumero },
    })

    if (!clienteExistente) {
      throw new AppError(
        ERRO_MSG_CLIENTE_EXTERNO.NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'CLIENTE_NOT_FOUND'
      )
    }

    const dadosAtualizacao = {}

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        throw new AppError(
          ERRO_MSG_CLIENTE_EXTERNO.CAMPO_NOME_OBRIGATORIO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'NOME_INVALIDO'
        )
      }
      dadosAtualizacao.nome = String(nome).trim().toUpperCase()
    }

    if (cnpj !== undefined) {
      dadosAtualizacao.cnpj =
        cnpj !== null ? String(cnpj).trim().toUpperCase() : ''
    }

    if (cidade !== undefined) {
      dadosAtualizacao.cidade = cidade
        ? String(cidade).trim().toUpperCase()
        : null
    }

    if (endereco !== undefined) {
      dadosAtualizacao.endereco = endereco
        ? String(endereco).trim().toUpperCase()
        : null
    }

    if (telefone !== undefined) {
      dadosAtualizacao.telefone = telefone ? String(telefone).trim() : null
    }

    if (vendedor !== undefined) {
      dadosAtualizacao.vendedor = vendedor
        ? String(vendedor).trim().toUpperCase()
        : null
    }

    if (atendimento !== undefined) {
      dadosAtualizacao.atendimento = atendimento
        ? String(atendimento).trim().toUpperCase()
        : null
    }

    if (frequencia !== undefined) {
      dadosAtualizacao.frequencia = frequencia
        ? String(frequencia).trim().toUpperCase()
        : null
    }

    if (status !== undefined) {
      const statusFormatado = String(status).trim().toLowerCase()
      if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
        throw new AppError(
          ERRO_MSG_CLIENTE_EXTERNO.STATUS_INVALIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      dadosAtualizacao.status = statusFormatado
    }

    const clienteAtualizado = await prismaCliente.clienteExterno.update({
      where: { id: idNumero },
      data: dadosAtualizacao,
    })

    return clienteAtualizado
  }
}

export { AtualizarClienteExternoServico }

