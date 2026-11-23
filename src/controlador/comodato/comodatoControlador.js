import { ComodatoServico } from '../../servico/comodato/comodatoServico.js'
import { EquipamentoComodatoServico } from '../../servico/comodato/equipamentoComodatoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class ComodatoControlador {
  // Equipamentos (Freezers, Mesas, Cadeiras, Chopeiras)
  async cadastrarEquipamento(req, res, next) {
    try {
      const { nome, valorReferencia } = req.body
      const servico = new EquipamentoComodatoServico()
      const resultado = await servico.cadastrar({
        nome,
        valorReferencia,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.EQUIPAMENTO_CRIADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listarEquipamentos(req, res, next) {
    try {
      const { ativo } = req.query
      const servico = new EquipamentoComodatoServico()
      const resultado = await servico.listar({ ativo })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  // Contratos de Comodato
  async criarComodato(req, res, next) {
    try {
      const { clienteId, responsavel, itens, observacao } = req.body

      const servico = new ComodatoServico()
      const resultado = await servico.criar({
        clienteId,
        responsavel,
        itens,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.COMODATO_CRIADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async adicionarMovimento(req, res, next) {
    try {
      const { id } = req.params
      const { equipamentoId, tipo, quantidade, data, observacao } = req.body

      const servico = new ComodatoServico()
      const resultado = await servico.adicionarMovimento({
        comodatoId: id,
        equipamentoId,
        tipo,
        quantidade,
        data,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.MOVIMENTO_COMODATO_REGISTRADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async fecharComodato(req, res, next) {
    try {
      const { id } = req.params

      const servico = new ComodatoServico()
      const resultado = await servico.fechar({
        comodatoId: id,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_FROTA.COMODATO_FECHADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listarComodatos(req, res, next) {
    try {
      const { clienteId, status } = req.query

      const servico = new ComodatoServico()
      const resultado = await servico.listar({ clienteId, status })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async gerarTermo(req, res, next) {
    try {
      const { id } = req.params

      const servico = new ComodatoServico()
      const resultado = await servico.gerarTermo({ comodatoId: id })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }
}

export { ComodatoControlador }
