import { LerFormasPagamentoServico } from '../../servico/formaPagamento/lerFormasPagamentoServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class LerFormasPagamentoControlador {
  async tratar(req, res, next) {
    try {
      const { status, incluirInativos, tipo, nome } = req.query

      const filtros = {
        status: status ? String(status).trim() : undefined,
        incluirInativos:
          incluirInativos === 'true' || incluirInativos === true,
        tipo: tipo ? String(tipo).trim() : undefined,
        nome: nome ? String(nome).trim() : undefined,
      }

      const servico = new LerFormasPagamentoServico()
      const resultado = await servico.executar(filtros)

      return res.status(HTTP_STATUS_CODES.OK).json(resultado)
    } catch (error) {
      next(error)
    }
  }
}

export { LerFormasPagamentoControlador }
