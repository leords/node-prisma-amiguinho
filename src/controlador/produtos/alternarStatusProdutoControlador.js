import { AlternarStatusProdutoServico } from '../../servico/produtos/alternarStatusProdutoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_PRODUTO,
} from '../../config/httpStatusCodes.js'

class AlternarStatusProdutoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const { status } = req.body || {}

      const servico = new AlternarStatusProdutoServico()
      const resultado = await servico.executar({ id, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_PRODUTO.STATUS_ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AlternarStatusProdutoControlador }
