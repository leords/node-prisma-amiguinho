import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_PRODUTO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AtualizarProdutoServico {
  async executar({
    id,
    nome,
    embalagem,
    segmento,
    fornecedor,
    precoVenda,
    precoCompra,
    peso,
    lucro,
    margem,
    quantidade,
    precoUndVenda,
    estoque,
    status,
  }) {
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

    const dadosAtualizacao = {}

    if (nome !== undefined) {
      if (typeof nome !== 'string' || !nome.trim()) {
        throw new AppError(
          ERRO_MSG_PRODUTO.CAMPO_NOME_OBRIGATORIO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'NOME_INVALIDO'
        )
      }
      dadosAtualizacao.nome = String(nome).trim().toUpperCase()
    }

    if (embalagem !== undefined) {
      dadosAtualizacao.embalagem = embalagem
        ? String(embalagem).trim().toUpperCase()
        : null
    }

    if (segmento !== undefined) {
      dadosAtualizacao.segmento = segmento
        ? String(segmento).trim().toUpperCase()
        : null
    }

    if (fornecedor !== undefined) {
      dadosAtualizacao.fornecedor = fornecedor
        ? String(fornecedor).trim().toUpperCase()
        : null
    }

    if (precoVenda !== undefined) {
      dadosAtualizacao.precoVenda = Number(precoVenda) || 0
    }

    if (precoCompra !== undefined) {
      dadosAtualizacao.precoCompra = Number(precoCompra) || 0
    }

    if (peso !== undefined) {
      dadosAtualizacao.peso = Number(peso) || 0
    }

    if (lucro !== undefined) {
      dadosAtualizacao.lucro = Number(lucro) || 0
    }

    if (margem !== undefined) {
      dadosAtualizacao.margem = Number(margem) || 0
    }

    if (quantidade !== undefined) {
      dadosAtualizacao.quantidade = Number(quantidade) || 0
    }

    if (precoUndVenda !== undefined) {
      dadosAtualizacao.precoUndVenda = Number(precoUndVenda) || 0
    }

    if (estoque !== undefined) {
      dadosAtualizacao.estoque = Number(estoque) || 0
    }

    if (status !== undefined) {
      const statusFormatado = String(status).trim().toLowerCase()
      if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
        throw new AppError(
          ERRO_MSG_PRODUTO.STATUS_INVALIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'STATUS_INVALIDO'
        )
      }
      dadosAtualizacao.status = statusFormatado
    }

    const produtoAtualizado = await prismaCliente.produto.update({
      where: { id: idNumero },
      data: dadosAtualizacao,
    })

    return produtoAtualizado
  }
}

export { AtualizarProdutoServico }
