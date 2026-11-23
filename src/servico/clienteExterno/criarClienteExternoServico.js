import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CLIENTE_EXTERNO,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class CriarClienteExternoServico {
  async executar({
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
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      throw new AppError(
        ERRO_MSG_CLIENTE_EXTERNO.CAMPO_NOME_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'NOME_OBRIGATORIO'
      )
    }

    const statusFormatado =
      status && typeof status === 'string' ? status.trim().toLowerCase() : 'ativo'

    if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
      throw new AppError(
        ERRO_MSG_CLIENTE_EXTERNO.STATUS_INVALIDO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'STATUS_INVALIDO'
      )
    }

    // Garante que a sequence do Postgres esteja sempre alinhada com o maior ID existente
    await prismaCliente.$executeRaw`
      SELECT setval(
        'clienteexterno_id_seq',
        COALESCE((SELECT MAX(id) FROM "ClienteExterno"), 1)
      );
    `

    const docFiscal = cnpj !== undefined && cnpj !== null ? String(cnpj).trim().toUpperCase() : ''

    const novoCliente = await prismaCliente.clienteExterno.create({
      data: {
        nome: String(nome).trim().toUpperCase(),
        cnpj: docFiscal,
        cidade: cidade ? String(cidade).trim().toUpperCase() : null,
        endereco: endereco ? String(endereco).trim().toUpperCase() : null,
        telefone: telefone ? String(telefone).trim() : null,
        vendedor: vendedor ? String(vendedor).trim().toUpperCase() : null,
        atendimento: atendimento ? String(atendimento).trim().toUpperCase() : null,
        frequencia: frequencia ? String(frequencia).trim().toUpperCase() : null,
        status: statusFormatado,
      },
    })

    return novoCliente
  }
}

export { CriarClienteExternoServico }

