import { AlternarStatusClienteExternoServico } from '../../servico/clienteExterno/alternarStatusClienteExternoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_EXTERNO,
} from '../../config/httpStatusCodes.js'

class AlternarStatusClienteExternoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { status } = req.body || {}

      const servico = new AlternarStatusClienteExternoServico()
      const resultado = await servico.executar({ id, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_CLIENTE_EXTERNO.STATUS_ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AlternarStatusClienteExternoControlador }

