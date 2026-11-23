import { CriarClienteDeliveryServico } from '../../servico/clienteDelivery/criarClienteDeliveryServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_DELIVERY,
} from '../../config/httpStatusCodes.js'

class CriarClienteDeliveryControlador {
  async tratar(req, res, next) {
    try {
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

      const servico = new CriarClienteDeliveryServico()
      const resultado = await servico.executar({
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

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_CLIENTE_DELIVERY.CRIADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CriarClienteDeliveryControlador }
