import { ERRO_MSG_CLIENTE_DELIVERY } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'

class LerClienteDeliveryServico {
  async executar(filtros) {
    const condicoes = {}

    if (filtros.id) {
      condicoes.id = Number(filtros.id)
    }
    if (filtros.nome) {
      condicoes.nome = {
        contains: filtros.nome.toUpperCase(),
      }
    }
    if (filtros.telefone) {
      condicoes.telefone = {
        contains: filtros.telefone,
      }
    }
    if (filtros.cidade) {
      condicoes.cidade = filtros.cidade.toUpperCase()
    }
    if (filtros.bairro) {
      condicoes.bairro = filtros.bairro.toUpperCase()
    }

    // Regra de Soft Delete:
    // Por padrão, lista apenas os ativos.
    // Se incluirInativos=true ou status=todos, lista todos.
    // Se status for especificado (ex: inativo), filtra especificamente por ele.
    if (
      filtros.incluirInativos ||
      (filtros.status && filtros.status.toLowerCase() === 'todos')
    ) {
      // Não restringe por status
    } else if (filtros.status) {
      condicoes.status = filtros.status.toLowerCase()
    } else {
      condicoes.status = 'ativo'
    }

    try {
      const clientes = await prismaCliente.clienteDelivery.findMany({
        where: condicoes,
        orderBy: {
          id: 'asc',
        },
      })

      if (!clientes) {
        throw new AppError(
          'Cliente não encontrado',
          HTTP_STATUS_CODES.NOT_FOUND,
          'CLIENTE_NOT_FOUND'
        )
      }

      return clientes
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { LerClienteDeliveryServico }
