import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AlertaServico {
  async listar({ status = 'PENDENTE', severidade, tipo } = {}) {
    const where = {}

    if (status) {
      where.status = String(status).toUpperCase()
    }

    if (severidade) {
      where.severidade = String(severidade).toUpperCase()
    }

    if (tipo) {
      where.tipo = String(tipo).toUpperCase()
    }

    return await prismaCliente.alerta.findMany({
      where,
      orderBy: [
        { severidade: 'desc' },
        { createdAt: 'desc' },
      ],
    })
  }

  async resolver({ id, status = 'RESOLVIDO' }) {
    const idAlerta = Number(id)

    if (isNaN(idAlerta)) {
      throw new AppError(
        ERRO_MSG_FROTA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const alerta = await prismaCliente.alerta.findUnique({
      where: { id: idAlerta },
    })

    if (!alerta) {
      throw new AppError(
        ERRO_MSG_FROTA.ALERTA_NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'ALERTA_NOT_FOUND'
      )
    }

    return await prismaCliente.alerta.update({
      where: { id: idAlerta },
      data: {
        status: String(status).toUpperCase(),
        resolvidoEm: new Date(),
      },
    })
  }
}

export { AlertaServico }
