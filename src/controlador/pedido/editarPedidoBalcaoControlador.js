import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import { EditarPedidoBalcao } from '../../servico/pedido/editarPedido/editarPedidoBalcao.js'

class EditarPedidoBalcaoControlador {
  async tratar(req, res, next) {
    try {
      const { uuid } = req.params
      const { pagamentos, dados } = req.body || {}

      if (!uuid || typeof uuid !== 'string') {
        throw new AppError(
          'UUID é obrigatório',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'UUID_NOT_FOUND'
        )
      }

      if (pagamentos !== undefined && !Array.isArray(pagamentos)) {
        throw new AppError(
          'pagamentos deve ser um array',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'DADOS_NOT_FOUND'
        )
      }

      if (dados !== undefined && !Array.isArray(dados)) {
        throw new AppError(
          'dados deve ser um array',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'DADOS_NOT_FOUND'
        )
      }

      const servico = new EditarPedidoBalcao()
      const resultado = await servico.executar(uuid, pagamentos, dados)
      return res.status(HTTP_STATUS_CODES.OK).json({
        sucesso: true,
        mensagem: 'Pedido editado com sucesso',
        resultado,
      })
    } catch (error) {
      console.log(error)
      next(error)
    }
  }
}

export { EditarPedidoBalcaoControlador }
