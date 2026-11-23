import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CARGA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class AdicionarPedidosCargaServico {
  async executar({ cargaId, pedidosIds }) {
    const idCarga = Number(cargaId)

    if (isNaN(idCarga)) {
      throw new AppError(
        ERRO_MSG_CARGA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    if (!Array.isArray(pedidosIds) || pedidosIds.length === 0) {
      throw new AppError(
        ERRO_MSG_CARGA.SEM_PEDIDOS,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'SEM_PEDIDOS'
      )
    }

    const idsFormatados = pedidosIds.map(Number).filter((id) => !isNaN(id))
    if (idsFormatados.length === 0) {
      throw new AppError(
        ERRO_MSG_CARGA.SEM_PEDIDOS,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'SEM_PEDIDOS'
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
          ERRO_MSG_CARGA.CARGA_NAO_PODE_RECEBER_PEDIDOS,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CARGA_NAO_PENDENTE'
        )
      }

      // 2. Vincula os novos pedidos à carga garantindo atomicamente que nenhum já foi alocado em outra carga
      const pedidosAtualizados = await prisma.pedidoExterno.updateMany({
        where: {
          id: { in: idsFormatados },
          cargaId: null, // Condição atômica anti-race condition
        },
        data: {
          cargaId: idCarga,
          status: 'carregado',
        },
      })

      if (pedidosAtualizados.count !== idsFormatados.length) {
        throw new AppError(
          'Um ou mais pedidos já foram alocados em outra carga ou não estão disponíveis',
          HTTP_STATUS_CODES.CONFLICT,
          'PEDIDO_JA_EM_CARGA'
        )
      }

      // 3. Busca todos os pedidos da carga consolidados para recalcular peso e quantidade
      const todosPedidos = await prisma.pedidoExterno.findMany({
        where: {
          cargaId: idCarga,
        },
        include: {
          itens: {
            include: {
              produto: true,
            },
          },
        },
      })

      let pesoTotal = 0
      for (const ped of todosPedidos) {
        for (const item of ped.itens) {
          const pesoUnitario = item.produto?.peso ? Number(item.produto.peso) : 0
          pesoTotal += Number(item.quantidade) * pesoUnitario
        }
      }

      // 4. Atualiza a carga com peso e quantidade consolidados
      const cargaAtualizada = await prisma.carga.update({
        where: { id: idCarga },
        data: {
          peso: Number(pesoTotal.toFixed(2)),
          quantidadePedido: todosPedidos.length,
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

export { AdicionarPedidosCargaServico }
