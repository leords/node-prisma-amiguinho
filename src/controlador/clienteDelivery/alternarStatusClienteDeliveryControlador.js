import { AlternarStatusClienteDeliveryServico } from '../../servico/clienteDelivery/alternarStatusClienteDeliveryServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_DELIVERY,
} from '../../config/httpStatusCodes.js'

class AlternarStatusClienteDeliveryControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { status } = req.body || {}

      const servico = new AlternarStatusClienteDeliveryServico()
      const resultado = await servico.executar({ id, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_CLIENTE_DELIVERY.STATUS_ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AlternarStatusClienteDeliveryControlador }
