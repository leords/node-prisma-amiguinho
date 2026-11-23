import { CancelarPagamentoBoletoServico } from '../../servico/pagamentoBoleto/cancelarPagamentoBoletoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_BOLETO,
} from '../../config/httpStatusCodes.js'

class CancelarPagamentoBoletoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { observacao } = req.body
      const usuarioId = req.user?.id || req.body.usuarioId

      const servico = new CancelarPagamentoBoletoServico()
      const resultado = await servico.executar({
        id,
        usuarioId,
        observacao,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_BOLETO.CANCELADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CancelarPagamentoBoletoControlador }
