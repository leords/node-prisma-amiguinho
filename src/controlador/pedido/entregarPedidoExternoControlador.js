import { EntregarPedidoExternoServico } from '../../servico/pedido/entregarPedidoExternoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_PEDIDOS,
} from '../../config/httpStatusCodes.js'

class EntregarPedidoExternoControlador {
  async tratar(req, res, next) {
    try {
      const identificador =
        req.params.id || req.params.uuid || req.body.identificador

      const {
        latitude,
        longitude,
        precisao,
        dataHora,
        atualizarGpsCliente,
      } = req.body || {}

      const servico = new EntregarPedidoExternoServico()
      const resultado = await servico.executar({
        identificador,
        latitude,
        longitude,
        precisao,
        dataHora,
        atualizarGpsCliente,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_PEDIDOS.ENTREGUE,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { EntregarPedidoExternoControlador }

