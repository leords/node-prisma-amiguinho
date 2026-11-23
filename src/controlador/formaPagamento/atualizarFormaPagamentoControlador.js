import { AtualizarFormaPagamentoServico } from '../../servico/formaPagamento/atualizarFormaPagamentoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FORMA,
} from '../../config/httpStatusCodes.js'

class AtualizarFormaPagamentoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { nome, tipo, status } = req.body

      const servico = new AtualizarFormaPagamentoServico()
      const resultado = await servico.executar({ id, nome, tipo, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_FORMA.ATUALIZADO,
        formaPagamento: resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AtualizarFormaPagamentoControlador }
