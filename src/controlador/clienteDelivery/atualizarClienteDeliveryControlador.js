import { AtualizarClienteDeliveryServico } from '../../servico/clienteDelivery/atualizarClienteDeliveryServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_DELIVERY,
} from '../../config/httpStatusCodes.js'

class AtualizarClienteDeliveryControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const {
        nome,
        telefone,
        endereco,
        numero,
        bairro,
        cidade,
        referencia,
        complemento,
        status,
      } = req.body

      const servico = new AtualizarClienteDeliveryServico()
      const resultado = await servico.executar({
        id,
        nome,
        telefone,
        endereco,
        numero,
        bairro,
        cidade,
        referencia,
        complemento,
        status,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_CLIENTE_DELIVERY.ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AtualizarClienteDeliveryControlador }
