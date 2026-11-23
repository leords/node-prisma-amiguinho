import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_PRODUTO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class CriarProdutoServico {
  async executar({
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
    status,
  }) {
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      throw new AppError(
        ERRO_MSG_PRODUTO.CAMPO_NOME_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'NOME_OBRIGATORIO'
      )
    }

    const statusFormatado = status && typeof status === 'string'
      ? status.trim().toLowerCase()
      : 'ativo'

    if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
      throw new AppError(
        ERRO_MSG_PRODUTO.STATUS_INVALIDO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'STATUS_INVALIDO'
      )
    }

    // Garante que a sequence do Postgres esteja sempre alinhada com o maior ID
    await prismaCliente.$executeRaw`
      SELECT setval(
        pg_get_serial_sequence('produtos', 'id'),
        COALESCE((SELECT MAX(id) FROM produtos), 1)
      );
    `

    const novoProduto = await prismaCliente.produto.create({
      data: {
        nome: String(nome).trim().toUpperCase(),
        embalagem: embalagem ? String(embalagem).trim().toUpperCase() : null,
        segmento: segmento ? String(segmento).trim().toUpperCase() : null,
        fornecedor: fornecedor ? String(fornecedor).trim().toUpperCase() : null,
        precoVenda: Number(precoVenda) || 0,
        precoCompra: Number(precoCompra) || 0,
        peso: Number(peso) || 0,
        lucro: Number(lucro) || 0,
        margem: Number(margem) || 0,
        quantidade: Number(quantidade) || 0,
        precoUndVenda: Number(precoUndVenda) || 0,
        status: statusFormatado,
      },
    })

    return novoProduto
  }
}

export { CriarProdutoServico }
