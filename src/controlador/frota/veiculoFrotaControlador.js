import { VeiculoFrotaServico } from '../../servico/frota/veiculo/veiculoFrotaServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class VeiculoFrotaControlador {
  async listar(req, res, next) {
    try {
      const { situacao, tipo, combustivel, status } = req.query
      const servico = new VeiculoFrotaServico()
      const resultado = await servico.listar({ situacao, tipo, combustivel, status })
      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async cadastrar(req, res, next) {
    try {
      const {
        placa,
        marca,
        modelo,
        tipo,
        ano,
        combustivel,
        kmAtual,
        pesoMaximo,
        situacao,
        motoristaResponsavelId,
        observacoes,
      } = req.body

      const servico = new VeiculoFrotaServico()
      const resultado = await servico.cadastrar({
        placa,
        marca,
        modelo,
        tipo,
        ano,
        combustivel,
        kmAtual,
        pesoMaximo,
        situacao,
        motoristaResponsavelId,
        observacoes,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: 'Veículo cadastrado na frota com sucesso',
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async atualizar(req, res, next) {
    try {
      const { id } = req.params
      const {
        marca,
        modelo,
        tipo,
        ano,
        combustivel,
        kmAtual,
        pesoMaximo,
        situacao,
        status,
        motoristaResponsavelId,
        observacoes,
      } = req.body

      const servico = new VeiculoFrotaServico()
      const resultado = await servico.atualizar({
        id,
        marca,
        modelo,
        tipo,
        ano,
        combustivel,
        kmAtual,
        pesoMaximo,
        situacao,
        status,
        motoristaResponsavelId,
        observacoes,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: 'Veículo da frota atualizado com sucesso',
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { VeiculoFrotaControlador }
