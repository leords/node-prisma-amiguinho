import { RegistrarQuilometragemServico } from '../../servico/frota/quilometragem/registrarQuilometragemServico.js'
import { ListarQuilometragemServico } from '../../servico/frota/quilometragem/listarQuilometragemServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class QuilometragemControlador {
  async registrar(req, res, next) {
    try {
      const {
        veiculoId,
        motoristaId,
        data,
        rota,
        kmFinal,
        kmPrevisto,
        observacao,
      } = req.body

      const servico = new RegistrarQuilometragemServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        data,
        rota,
        kmFinal,
        kmPrevisto,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.QUILOMETRAGEM_REGISTRADA,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listar(req, res, next) {
    try {
      const { veiculoId, motoristaId, dataInicio, dataFim } = req.query

      const servico = new ListarQuilometragemServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        dataInicio,
        dataFim,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { QuilometragemControlador }
