import { AlternarStatusFormaPagamentoServico } from '../../servico/formaPagamento/alternarStatusFormaPagamentoServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class AlternarStatusFormaPagamentoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { status } = req.body || {}

      const servico = new AlternarStatusFormaPagamentoServico()
      const resultado = await servico.executar({ id, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: `Status da forma de pagamento alterado para ${resultado.status} com sucesso!`,
        id: resultado.id,
        status: resultado.status,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AlternarStatusFormaPagamentoControlador }
