import { VencimentoServico } from '../../servico/frota/vencimento/vencimentoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class VencimentoControlador {
  async criar(req, res, next) {
    try {
      const {
        nome,
        tipo,
        dataVencimento,
        descricao,
        responsavel,
        veiculoId,
      } = req.body

      const servico = new VencimentoServico()
      const resultado = await servico.criar({
        nome,
        tipo,
        dataVencimento,
        descricao,
        responsavel,
        veiculoId,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.VENCIMENTO_REGISTRADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listar(req, res, next) {
    try {
      const { tipo, veiculoId, ativo, diasAlerta } = req.query

      const servico = new VencimentoServico()
      const resultado = await servico.listar({
        tipo,
        veiculoId,
        ativo,
        diasAlerta,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }
}

export { VencimentoControlador }
