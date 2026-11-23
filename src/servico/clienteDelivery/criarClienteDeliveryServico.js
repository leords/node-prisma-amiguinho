import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CLIENTE_DELIVERY,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class CriarClienteDeliveryServico {
  async executar({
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
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      throw new AppError(
        ERRO_MSG_CLIENTE_DELIVERY.CAMPO_NOME_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'NOME_OBRIGATORIO'
      )
    }

    const statusFormatado =
      status && typeof status === 'string' ? status.trim().toLowerCase() : 'ativo'

    if (statusFormatado !== 'ativo' && statusFormatado !== 'inativo') {
      throw new AppError(
        ERRO_MSG_CLIENTE_DELIVERY.STATUS_INVALIDO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'STATUS_INVALIDO'
      )
    }

    // Garante que a sequence do Postgres esteja sempre alinhada com o maior ID existente
    await prismaCliente.$executeRaw`
      SELECT setval(
        'clientedelivery_id_seq',
        COALESCE((SELECT MAX(id) FROM "ClienteDelivery"), 1)
      );
    `

    let numeroFormatado = null
    if (numero !== undefined && numero !== null && String(numero).trim() !== '') {
      const numConvertido = Number(numero)
      numeroFormatado = isNaN(numConvertido) ? null : numConvertido
    }

    const novoCliente = await prismaCliente.clienteDelivery.create({
      data: {
        nome: String(nome).trim().toUpperCase(),
        telefone: telefone ? String(telefone).trim() : null,
        endereco: endereco ? String(endereco).trim().toUpperCase() : null,
        numero: numeroFormatado,
        bairro: bairro ? String(bairro).trim().toUpperCase() : null,
        cidade: cidade ? String(cidade).trim().toUpperCase() : null,
        referencia: referencia ? String(referencia).trim().toUpperCase() : null,
        complemento: complemento ? String(complemento).trim().toUpperCase() : null,
        status: statusFormatado,
      },
    })

    return novoCliente
  }
}

export { CriarClienteDeliveryServico }
