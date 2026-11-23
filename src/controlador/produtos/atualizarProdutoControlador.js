import { AtualizarProdutoServico } from '../../servico/produtos/atualizarProdutoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_PRODUTO,
} from '../../config/httpStatusCodes.js'

class AtualizarProdutoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const {
        nome,
        embalagem,
        segmento,
        fornecedor,
        precoVenda,
        precoCompra,
        peso,
        lucro,
        margem,
        quantidade,
        precoUndVenda,
        estoque,
        status,
      } = req.body

      const servico = new AtualizarProdutoServico()
      const resultado = await servico.executar({
        id,
        nome,
        embalagem,
        segmento,
        fornecedor,
        precoVenda,
        precoCompra,
        peso,
        lucro,
        margem,
        quantidade,
        precoUndVenda,
        estoque,
        status,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_PRODUTO.ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AtualizarProdutoControlador }
