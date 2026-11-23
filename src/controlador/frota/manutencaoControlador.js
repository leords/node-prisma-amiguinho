import { RegistrarManutencaoServico } from '../../servico/frota/manutencao/registrarManutencaoServico.js'
import { ListarManutencaoServico } from '../../servico/frota/manutencao/listarManutencaoServico.js'
import { CriarManutencaoProgramadaServico } from '../../servico/frota/manutencao/criarManutencaoProgramadaServico.js'
import { ListarManutencaoProgramadaServico } from '../../servico/frota/manutencao/listarManutencaoProgramadaServico.js'
import { RealizarManutencaoProgramadaServico } from '../../servico/frota/manutencao/realizarManutencaoProgramadaServico.js'
import { EmpresaManutencaoServico } from '../../servico/frota/manutencao/empresaManutencaoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_FROTA,
} from '../../config/httpStatusCodes.js'

class ManutencaoControlador {
  // Manutenção Geral / Corretiva
  async registrar(req, res, next) {
    try {
      const {
        veiculoId,
        motoristaId,
        empresaId,
        data,
        km,
        descricao,
        motivo,
        valor,
        observacao,
      } = req.body

      const servico = new RegistrarManutencaoServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        empresaId,
        data,
        km,
        descricao,
        motivo,
        valor,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.MANUTENCAO_REGISTRADA,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listar(req, res, next) {
    try {
      const { veiculoId, motoristaId, empresaId, dataInicio, dataFim } = req.query

      const servico = new ListarManutencaoServico()
      const resultado = await servico.executar({
        veiculoId,
        motoristaId,
        empresaId,
        dataInicio,
        dataFim,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  // Manutenção Programada Preventiva
  async criarProgramada(req, res, next) {
    try {
      const {
        veiculoId,
        nome,
        intervaloKm,
        intervaloDias,
        ultimaKm,
        ultimaData,
      } = req.body

      const servico = new CriarManutencaoProgramadaServico()
      const resultado = await servico.executar({
        veiculoId,
        nome,
        intervaloKm,
        intervaloDias,
        ultimaKm,
        ultimaData,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.MANUTENCAO_PROGRAMADA_CRIADA,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listarProgramada(req, res, next) {
    try {
      const { veiculoId, status, ativo } = req.query

      const servico = new ListarManutencaoProgramadaServico()
      const resultado = await servico.executar({ veiculoId, status, ativo })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async realizarProgramada(req, res, next) {
    try {
      const { id } = req.params
      const {
        data,
        km,
        valor,
        empresaId,
        motoristaId,
        descricao,
        motivo,
        observacao,
      } = req.body

      const servico = new RealizarManutencaoProgramadaServico()
      const resultado = await servico.executar({
        manutencaoProgramadaId: id,
        data,
        km,
        valor,
        empresaId,
        motoristaId,
        descricao,
        motivo,
        observacao,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_FROTA.MANUTENCAO_REALIZADA,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  // Empresas Mecânicas / Manutenção
  async criarEmpresa(req, res, next) {
    try {
      const { nome, telefone, responsavel, endereco, cnpj, observacoes } = req.body

      const servico = new EmpresaManutencaoServico()
      const resultado = await servico.criar({
        nome,
        telefone,
        responsavel,
        endereco,
        cnpj,
        observacoes,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_FROTA.EMPRESA_CRIADA,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async listarEmpresas(req, res, next) {
    try {
      const { status } = req.query
      const servico = new EmpresaManutencaoServico()
      const resultado = await servico.listar({ status })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }
}

export { ManutencaoControlador }
