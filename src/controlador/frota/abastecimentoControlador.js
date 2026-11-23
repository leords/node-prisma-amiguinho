import { RegistrarAbastecimentoServico } from '../../servico/frota/abastecimento/registrarAbastecimentoServico.js'
import { ListarAbastecimentoServico } from '../../servico/frota/abastecimento/listarAbastecimentoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class AbastecimentoControlador {
  async registrar(req, res, next) {
    try {
      const {
        veiculoId,
        motoristaId,
        data,
        combustivel,
        litros,
        valorTotal,
        km,
        posto,
        observacao,
      } = req.body

      const servico = new RegistrarAbastecimentoServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        data,
        combustivel,
        litros,
        valorTotal,
        km,
        posto,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.ABASTECIMENTO_REGISTRADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listar(req, res, next) {
    try {
      const { veiculoId, motoristaId, combustivel, dataInicio, dataFim } = req.query

      const servico = new ListarAbastecimentoServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        combustivel,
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

export { AbastecimentoControlador }
