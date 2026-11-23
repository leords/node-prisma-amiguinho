import { StatusPedidoServico } from '../../servico/pedido/statusPedidoServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class StatusPedidoControlador {
  async tratar(req, res, next) {
    try {
      const { setor, uuid } = req.params

      const servico = new StatusPedidoServico()
      const resultado = await servico.executar({ setor, uuid })

      return res.status(HTTP_STATUS_CODES.OK).json(resultado)
    } catch (error) {
      next(error)
    }
  }
}

export { StatusPedidoControlador }

