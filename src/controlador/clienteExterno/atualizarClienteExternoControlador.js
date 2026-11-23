import { AtualizarClienteExternoServico } from '../../servico/clienteExterno/atualizarClienteExternoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_EXTERNO,
} from '../../config/httpStatusCodes.js'

class AtualizarClienteExternoControlador {
  async tratar(req, res, next) {
    try {
      const { id } = req.params
      const {
        nome,
        cnpj,
        cidade,
        endereco,
        telefone,
        vendedor,
        atendimento,
        frequencia,
        status,
      } = req.body

      const servico = new AtualizarClienteExternoServico()
      const resultado = await servico.executar({
        id,
        nome,
        cnpj,
        cidade,
        endereco,
        telefone,
        vendedor,
        atendimento,
        frequencia,
        status,
      })

      return res.status(HTTP_STATUS_CODES.OK).json({
        mensagem: SUCESSO_MSG_CLIENTE_EXTERNO.ATUALIZADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { AtualizarClienteExternoControlador }

