import {
  ERRO_MSG_CLIENTE_DELIVERY,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import { LerClienteDeliveryServico } from '../../servico/clienteDelivery/lerClienteDeliveryServico.js'
import { coletarErro } from '../../utilidades/coletarErro.js'

class LerClienteDeliveryControlador {
  async tratar(req, res, next) {
    const id = req.query.id ? Number(req.query.id) : undefined
    const nome = req.query.nome ? req.query.nome : undefined
    const telefone = req.query.telefone ? String(req.query.telefone).trim() : undefined
    const cidade = req.query.cidade ? req.query.cidade : undefined
    const bairro = req.query.bairro ? req.query.bairro : undefined
    const status = req.query.status ? String(req.query.status).trim() : undefined
    const incluirInativos =
      req.query.incluirInativos === 'true' || req.query.incluirInativos === true

    try {
      if (id && isNaN(id)) {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.TIPO_ID,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'ID_NOT_FOUND'
        )
      }
      if (nome && typeof nome !== 'string') {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.TIPO_NOME,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'NOME_NOT_FOUND'
        )
      }
      if (cidade && typeof cidade !== 'string') {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.TIPO_CIDADE,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CIDADE_NOT_FOUND'
        )
      }
      if (bairro && typeof bairro !== 'string') {
        throw new AppError(
          ERRO_MSG_CLIENTE_DELIVERY.TIPO_BAIRRO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'BAIRRO_NOT_FOUND'
        )
      }

      const filtros = {
        id,
        nome,
        telefone,
        cidade,
        bairro,
        status,
        incluirInativos,
      }

      const servico = new LerClienteDeliveryServico()
      const resultado = await servico.executar(filtros)

      return res.status(HTTP_STATUS_CODES.OK).json(resultado)
    } catch (error) {
      console.log(error)
      next(error)
    }
  }
}

export { LerClienteDeliveryControlador }
