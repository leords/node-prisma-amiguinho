import { MotoristaFrotaServico } from '../../servico/frota/motorista/motoristaFrotaServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class MotoristaFrotaControlador {
  async listar(req, res, next) {
    try {
      const { cargo, status } = req.query
      const servico = new MotoristaFrotaServico()
      const resultado = await servico.listar({ cargo, status })
      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async cadastrar(req, res, next) {
    try {
      const { nome, cpf, telefone, cargo, observacoes } = req.body

      const servico = new MotoristaFrotaServico()
      const resultado = await servico.cadastrar({
        nome,
        cpf,
        telefone,
        cargo,
        observacoes,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: 'Motorista cadastrado na frota com sucesso',
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }

  async atualizar(req, res, next) {
    try {
      const { id } = req.params
      const { nome, telefone, cargo, observacoes, status } = req.body

      const servico = new MotoristaFrotaServico()
      const resultado = await servico.atualizar({
        id,
        nome,
        telefone,
        cargo,
        observacoes,
        status,
        usuarioId: req.user?.id,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: 'Motorista da frota atualizado com sucesso',
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { MotoristaFrotaControlador }
