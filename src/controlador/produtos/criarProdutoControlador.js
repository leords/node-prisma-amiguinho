import { CriarProdutoServico } from '../../servico/produtos/criarProdutoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_PRODUTO,
} from '../../config/httpStatusCodes.js'

class CriarProdutoControlador {
  async tratar(req, res, next) {
    try {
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
        status,
      } = req.body

      const servico = new CriarProdutoServico()
      const resultado = await servico.executar({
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
        status,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_PRODUTO.CRIADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CriarProdutoControlador }
