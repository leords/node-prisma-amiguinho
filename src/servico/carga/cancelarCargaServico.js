import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CARGA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class CancelarCargaServico {
  async executar({ id }) {
    const cargaId = Number(id)

    if (isNaN(cargaId)) {
      throw new AppError(
        ERRO_MSG_CARGA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    const resultado = await prismaCliente.$transaction(async (prisma) => {
      // 1. Lock pessimista na Carga (FOR UPDATE) para serializar com despacho ou outras mutações
      const [cargaLock] = await prisma.$queryRaw`
        SELECT id, status 
        FROM cargas
        WHERE id = ${cargaId}
        FOR UPDATE
      `

      if (!cargaLock) {
        throw new AppError(
          ERRO_MSG_CARGA.NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'CARGA_NOT_FOUND'
        )
      }

      const statusCarga = String(cargaLock.status || '').toLowerCase()
      if (statusCarga !== 'pendente') {
        throw new AppError(
          ERRO_MSG_CARGA.CARGA_NAO_PODE_SER_CANCELADA,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CARGA_NAO_PENDENTE'
        )
      }

      // 2. Devolve todos os pedidos vinculados para pendente e desvincula da carga
      const pedidosAtualizados = await prisma.pedidoExterno.updateMany({
        where: {
          cargaId: cargaId,
        },
        data: {
          cargaId: null,
          status: 'pendente',
        },
      })

      // 3. Exclui a carga do banco de dados
      await prisma.carga.delete({
        where: { id: cargaId },
      })

      return {
        totalPedidosLiberados: pedidosAtualizados.count,
      }
    })

    return resultado
  }
}

export { CancelarCargaServico }
