import { BaixarPagamentoBoletoServico } from '../../servico/pagamentoBoleto/baixarPagamentoBoletoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_BOLETO,
} from '../../config/httpStatusCodes.js'

class BaixarPagamentoBoletoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { observacao, dataPagamento } = req.body
      const usuarioId = req.user?.id || req.body.usuarioId

      const servico = new BaixarPagamentoBoletoServico()
      const resultado = await servico.executar({
        id,
        usuarioId,
        observacao,
        dataPagamento,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_BOLETO.BAIXADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { BaixarPagamentoBoletoControlador }
