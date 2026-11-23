import { CriarClienteExternoServico } from '../../servico/clienteExterno/criarClienteExternoServico.js'
import {
  HTTP_STATUS_CODES,
  SUCESSO_MSG_CLIENTE_EXTERNO,
} from '../../config/httpStatusCodes.js'

class CriarClienteExternoControlador {
  async tratar(req, res, next) {
    try {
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

      const servico = new CriarClienteExternoServico()
      const resultado = await servico.executar({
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

      return res.status(HTTP_STATUS_CODES.CREATED).json({
        mensagem: SUCESSO_MSG_CLIENTE_EXTERNO.CRIADO,
        resultado,
      })
    } catch (error) {
      next(error)
    }
  }
}

export { CriarClienteExternoControlador }

