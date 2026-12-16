import { CustoInternoServico } from '../../servico/custoInterno/custoInternoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class CustoInternoControlador {
  async registrar(req, res, next) {
    try {
      const { data, categoria, valor, descricao, observacao } = req.body

      const servico = new CustoInternoServico()
      const resultado = await servico.registrar({
        data,
        categoria,
        valor,
        descricao,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.CUSTO_INTERNO_REGISTRADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listar(req, res, next) {
    try {
      const { categoria, usuarioId, dataInicio, dataFim, status } = req.query

      const servico = new CustoInternoServico()
      const resultado = await servico.listar({
        categoria,
        usuarioId,
        dataInicio,
        dataFim,
        status,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async cancelar(req, res, next) {
    try {
      const { id } = req.params
      const { motivo, motivoCancelamento } = req.body || {}

      const servico = new CustoInternoServico()
      const resultado = await servico.cancelar({
        id,
        motivo: motivo ?? motivoCancelamento,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_FROTA.CUSTO_INTERNO_CANCELADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CustoInternoControlador }
