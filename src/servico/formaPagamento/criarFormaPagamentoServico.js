import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FORMA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class CriarFormaPagamentoServico {
  async executar({ nome, tipo, status }) {
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      throw new AppError(
        ERRO_MSG_FORMA.CAMPO_NOME_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'NOME_OBRIGATORIO'
      )
    }

    if (!tipo || typeof tipo !== 'string' || !tipo.trim()) {
      throw new AppError(
        ERRO_MSG_FORMA.CAMPO_TIPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_OBRIGATORIO'
      )
    }

    const statusFormatado =
      status && typeof status === 'string'
        ? status.trim().toUpperCase()
        : 'ATIVO'

    if (statusFormatado !== 'ATIVO' && statusFormatado !== 'INATIVO') {
      throw new AppError(
        ERRO_MSG_FORMA.TIPO_STATUS,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'STATUS_INVALIDO'
      )
    }

    // Garante que a sequence do Postgres esteja sempre alinhada com o maior ID
    await prismaCliente.$executeRaw`
      SELECT setval(
        pg_get_serial_sequence('"formaPagamentos"', 'id'),
        COALESCE((SELECT MAX(id) FROM "formaPagamentos"), 1)
      );
    `

    const novaForma = await prismaCliente.formaPagamento.create({
      data: {
        nome: String(nome).trim().toUpperCase(),
        tipo: String(tipo).trim(),
        status: statusFormatado,
      },
    })

    return novaForma
  }
}

export { CriarFormaPagamentoServico }
