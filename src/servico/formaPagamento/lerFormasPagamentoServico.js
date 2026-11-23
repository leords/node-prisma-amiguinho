import prismaCliente from '../../prisma/index.js'

class LerFormasPagamentoServico {
  async executar(filtros = {}) {
    const condicoes = {}

    if (filtros.nome) {
      condicoes.nome = {
        contains: String(filtros.nome).trim().toUpperCase(),
      }
    }

    if (filtros.tipo) {
      condicoes.tipo = {
        contains: String(filtros.tipo).trim(),
        mode: 'insensitive',
      }
    }

    // Regra de Soft Delete:
    // Por padrão, lista apenas as ATIVO.
    // Se incluirInativos=true ou status=TODOS, não filtra status.
    // Se status for especificado (ex: INATIVO ou ATIVO), filtra por ele de forma tolerante a maiúsculas/minúsculas.
    const statusNormalizado = filtros.status
      ? String(filtros.status).trim().toUpperCase()
      : undefined

    if (
      filtros.incluirInativos ||
      statusNormalizado === 'TODOS'
    ) {
      // Não restringe por status
    } else if (statusNormalizado) {
      condicoes.status = {
        in: [statusNormalizado, statusNormalizado.toLowerCase()],
      }
    } else {
      condicoes.status = {
        in: ['ATIVO', 'ativo'],
      }
    }

    const formas = await prismaCliente.formaPagamento.findMany({
      where: condicoes,
      orderBy: {
        id: 'asc',
      },
    })

    return formas
  }
}

export { LerFormasPagamentoServico }
