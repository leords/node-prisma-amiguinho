import { AlertaServico } from '../../servico/alerta/alertaServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class AlertaControlador {
  async listar(req, res, next) {
    try {
      const { status, severidade, tipo } = req.query

      const servico = new AlertaServico()
      const resultado = await servico.listar({ status, severidade, tipo })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async resolver(req, res, next) {
    try {
      const { id } = req.params
      const { status } = req.body

      const servico = new AlertaServico()
      const resultado = await servico.resolver({ id, status })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_FROTA.ALERTA_RESOLVIDO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AlertaControlador }
