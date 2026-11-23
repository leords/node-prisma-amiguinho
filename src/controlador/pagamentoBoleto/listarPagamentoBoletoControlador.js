import { ListarPagamentoBoletoServico } from '../../servico/pagamentoBoleto/listarPagamentoBoletoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_BOLETO,
} from '../../config/httpStatusCodes.js'

class ListarPagamentoBoletoControlador {
  async tratar(req, res, next) {
    try {
      const { status, setor, dataInicio, dataFim, termo } = req.query

      const servico = new ListarPagamentoBoletoServico()
      const resultado = await servico.executar({
        status,
        setor,
        dataInicio,
        dataFim,
        termo,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_BOLETO.LISTADO,
        total: resultado.length,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { ListarPagamentoBoletoControlador }
