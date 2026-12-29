import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class StatusPedidoServico {
  async executar({ setor, uuid }) {
    const setorNormalizado = String(setor || '').trim().toLowerCase()
    const setoresPermitidos = ['externo', 'delivery', 'balcao']

    if (!setorNormalizado || !setoresPermitidos.includes(setorNormalizado)) {
      throw new AppError(
        'Setor inválido',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'SETOR_INVALIDO'
      )
    }

    const uuidFormatado = String(uuid || '').trim()
    if (!uuidFormatado) {
      throw new AppError(
        'UUID do pedido é obrigatório',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'UUID_INVALIDO'
      )
    }

    let pedido = null

    // Consulta rápida selecionando apenas os campos necessários
    if (setorNormalizado === 'externo') {
      pedido = await prismaCliente.pedidoExterno.findUnique({
        where: { uuid: uuidFormatado },
        select: {
          uuid: true,
          status: true,
          cargaId: true,
        },
      })
    } else if (setorNormalizado === 'delivery') {
      pedido = await prismaCliente.pedidoDelivery.findUnique({
        where: { uuid: uuidFormatado },
        select: {
          uuid: true,
          status: true,
        },
      })
    } else if (setorNormalizado === 'balcao') {
      pedido = await prismaCliente.pedidoBalcao.findUnique({
        where: { uuid: uuidFormatado },
        select: {
          uuid: true,
          status: true,
        },
      })
    }

    if (!pedido) {
      throw new AppError(
        'Pedido não encontrado',
        HTTP_STATUS_CODES.NOT_FOUND,
        'PEDIDO_NOT_FOUND'
      )
    }

    const statusFormatado = String(pedido.status || '').toLowerCase()
    const cargaId = pedido.cargaId !== undefined ? pedido.cargaId : null

    // Balcão e Delivery liberados para edição em qualquer status
    if (setorNormalizado === 'balcao' || setorNormalizado === 'delivery') {
      return {
        uuid: pedido.uuid,
        status: pedido.status,
        cargaId,
        podeEditar: true,
        motivoBloqueio: null,
      }
    }

    let podeEditar = true
    let motivoBloqueio = null

    if (statusFormatado === 'carregado') {
      podeEditar = false
      motivoBloqueio = 'O pedido consta como já carregado.'
    } else if (cargaId !== null) {
      podeEditar = false
      motivoBloqueio = 'O pedido já está vinculado a uma carga de entrega.'
    } else if (statusFormatado === 'cancelado') {
      podeEditar = false
      motivoBloqueio = 'O pedido está cancelado.'
    } else if (statusFormatado === 'devolvido') {
      podeEditar = false
      motivoBloqueio = 'O pedido consta como devolvido.'
    } else if (statusFormatado === 'finalizado') {
      podeEditar = false
      motivoBloqueio = 'O pedido já foi finalizado.'
    }

    return {
      uuid: pedido.uuid,
      status: pedido.status,
      cargaId,
      podeEditar,
      motivoBloqueio,
    }
  }
}

export { StatusPedidoServico }

