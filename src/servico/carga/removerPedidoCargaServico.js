import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CARGA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class RemoverPedidoCargaServico {
  async executar({ cargaId, pedidoId }) {
    const idCarga = Number(cargaId)
    const idPedido = Number(pedidoId)

    if (isNaN(idCarga) || isNaN(idPedido)) {
      throw new AppError(
        ERRO_MSG_CARGA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    const resultado = await prismaCliente.$transaction(async (prisma) => {
      // 1. Lock pessimista na Carga (FOR UPDATE)
      const [cargaLock] = await prisma.$queryRaw`
        SELECT id, status 
        FROM cargas
        WHERE id = ${idCarga}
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
          ERRO_MSG_CARGA.CARGA_JA_EM_ROTA_OU_FINALIZADA,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CARGA_NAO_PENDENTE'
        )
      }

      // 2. Desvincula o pedido da carga condicionalmente (garante atomicidade)
      const updateResult = await prisma.pedidoExterno.updateMany({
        where: {
          id: idPedido,
          cargaId: idCarga,
        },
        data: {
          cargaId: null,
          status: 'pendente',
        },
      })

      if (updateResult.count === 0) {
        throw new AppError(
          ERRO_MSG_CARGA.PEDIDO_NAO_PERTENCE_CARGA,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'PEDIDO_NAO_PERTENCE_CARGA'
        )
      }

      // 3. Recalcula peso e quantidade dos pedidos restantes consultando o banco de forma consistente (evita Lost Update)
      const pedidosRestantes = await prisma.pedidoExterno.findMany({
        where: { cargaId: idCarga },
        include: {
          itens: {
            include: {
              produto: true,
            },
          },
        },
      })

      let novoPesoTotal = 0
      for (const ped of pedidosRestantes) {
        for (const item of ped.itens) {
          const pesoUnitario = item.produto?.peso ? Number(item.produto.peso) : 0
          novoPesoTotal += Number(item.quantidade) * pesoUnitario
        }
      }

      // 4. Atualiza a carga com o novo peso e quantidade consolidados
      const cargaAtualizada = await prisma.carga.update({
        where: { id: idCarga },
        data: {
          peso: Number(novoPesoTotal.toFixed(2)),
          quantidadePedido: pedidosRestantes.length,
        },
        include: {
          veiculo: true,
          motorista: true,
          pedidos: {
            include: {
              cliente: true,
              formaPagamento: true,
              itens: {
                include: {
                  produto: true,
                },
              },
            },
          },
        },
      })

      return cargaAtualizada
    })

    return resultado
  }
}

export { RemoverPedidoCargaServico }
