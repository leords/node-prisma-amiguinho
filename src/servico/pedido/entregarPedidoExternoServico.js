import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_PEDIDOS,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class EntregarPedidoExternoServico {
  async executar({
    identificador,
    latitude,
    longitude,
    precisao,
    dataHora,
    atualizarGpsCliente,
  }) {
    if (!identificador) {
      throw new AppError(
        'Identificador do pedido é obrigatório',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_AUSENTE'
      )
    }

    const isNumero = !isNaN(Number(identificador))
    const idWhere = isNumero ? Number(identificador) : null
    const uuidWhere = !isNumero ? String(identificador) : null

    return await prismaCliente.$transaction(async (tx) => {
      // 1. Lock pessimista no pedido externo (FOR UPDATE)
      const [pedidoLock] = isNumero
        ? await tx.$queryRaw`
            SELECT id, "clienteId", status, "cargaId" FROM "PedidoExterno"
            WHERE id = ${idWhere}
            FOR UPDATE
          `
        : await tx.$queryRaw`
            SELECT id, "clienteId", status, "cargaId" FROM "PedidoExterno"
            WHERE uuid = ${uuidWhere}
            FOR UPDATE
          `

      if (!pedidoLock) {
        throw new AppError(
          ERRO_MSG_PEDIDOS.NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'PEDIDO_NOT_FOUND'
        )
      }

      const statusAtual = String(pedidoLock.status || '').toLowerCase()

      if (statusAtual === 'cancelado') {
        throw new AppError(
          ERRO_MSG_PEDIDOS.JA_CANCELADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'PEDIDO_JA_CANCELADO'
        )
      }

      if (statusAtual === 'devolvido') {
        throw new AppError(
          ERRO_MSG_PEDIDOS.JA_DEVOLVIDO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'PEDIDO_JA_DEVOLVIDO'
        )
      }

      // Prepara campos de entrega
      const dataUpdatePedido = {
        status: 'entregue',
        dataEntrega: dataHora ? new Date(dataHora) : new Date(),
      }

      const latNum =
        latitude != null && !isNaN(Number(latitude)) ? Number(latitude) : null
      const lngNum =
        longitude != null && !isNaN(Number(longitude)) ? Number(longitude) : null
      const precNum =
        precisao != null && !isNaN(Number(precisao)) ? Number(precisao) : null

      const coordenadasValidas =
        latNum != null &&
        lngNum != null &&
        (latNum !== 0 || lngNum !== 0) &&
        Math.abs(latNum) <= 90 &&
        Math.abs(lngNum) <= 180

      if (coordenadasValidas) {
        dataUpdatePedido.latitudeEntrega = latNum
        dataUpdatePedido.longitudeEntrega = lngNum
      }
      if (precNum != null) {
        dataUpdatePedido.precisaoGps = precNum
      }

      // 2. Atualiza o status do pedido para 'entregue' e grava dados de auditoria de entrega
      const pedidoAtualizado = await tx.pedidoExterno.update({
        where: { id: pedidoLock.id },
        data: dataUpdatePedido,
        include: {
          cliente: true,
          formaPagamento: true,
          carga: true,
          itens: {
            include: {
              produto: true,
            },
          },
        },
      })

      // 3. Atualiza coordenadas no ClienteExterno caso tenhamos coordenadas válidas
      const clienteId = pedidoAtualizado.clienteId || pedidoLock.clienteId
      if (coordenadasValidas && clienteId) {
        const clienteAtual = pedidoAtualizado.cliente
        const clienteSemCoordenadas =
          clienteAtual?.latitude == null || clienteAtual?.longitude == null
        const deveAtualizar =
          atualizarGpsCliente === true || clienteSemCoordenadas

        if (deveAtualizar) {
          await tx.clienteExterno.update({
            where: { id: clienteId },
            data: {
              latitude: latNum,
              longitude: lngNum,
            },
          })

          if (pedidoAtualizado.cliente) {
            pedidoAtualizado.cliente.latitude = latNum
            pedidoAtualizado.cliente.longitude = lngNum
          }
        }
      }

      return pedidoAtualizado
    })
  }
}

export { EntregarPedidoExternoServico }

