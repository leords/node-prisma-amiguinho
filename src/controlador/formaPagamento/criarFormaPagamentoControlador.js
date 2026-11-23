import { CriarFormaPagamentoServico } from '../../servico/formaPagamento/criarFormaPagamentoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FORMA,
} from '../../config/httpStatusCodes.js'

class CriarFormaPagamentoControlador {
  async tratar(req, res, next) {
    try {
      const { nome, tipo, status } = req.body

      const servico = new CriarFormaPagamentoServico()
      const resultado = await servico.executar({ nome, tipo, status })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FORMA.CRIADO,
        formaPagamento: resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CriarFormaPagamentoControlador }
