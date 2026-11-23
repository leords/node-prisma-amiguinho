import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'
import { EntradaEstoqueServico } from '../estoque/entrada/entradaEstoqueServico.js'

class EditarOrdemCompraServico {
  async executar(id, status, usuarioId) {
    const idOrdem = Number(id)
    if (isNaN(idOrdem)) {
      throw new AppError(
        'ID inválido para ordem de compra',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    try {
      return await prismaCliente.$transaction(async (prisma) => {
        // 1. Lock pessimista na ordem de compra (FOR UPDATE) para serializar transições concorrentes
        const [ordemLock] = await prisma.$queryRaw`
          SELECT id, status, "fornecedorId", "usuarioId" 
          FROM "OrdemCompra"
          WHERE id = ${idOrdem}
          FOR UPDATE
        `

        if (!ordemLock) {
          throw new AppError(
            'Ordem de compra não encontrada',
            HTTP_STATUS_CODES.NOT_FOUND,
            'ORDEM_COMPRA_NOT_FOUND'
          )
        }

        // Valida se a operação é redundante
        if (ordemLock.status === status) {
          throw new AppError(
            `O status já está como: ${status}`,
            HTTP_STATUS_CODES.CONFLICT,
            'STATUS_CONFLICT'
          )
        }

        // Não permite que uma ordem Em Pendente seja cancelada
        if (status === 'Cancelada' && ordemLock.status === 'Pendente') {
          throw new AppError(
            'Não é possível cancelar uma ordem em andamento. Reabra primeiro.',
            HTTP_STATUS_CODES.BAD_REQUEST,
            'FINALIZAR_INVALIDO'
          )
        }

        // Não permite que uma ordem finalizada seja cancelada
        if (status === 'Cancelada' && ordemLock.status === 'Finalizada') {
          throw new AppError(
            'Não é possível cancelar uma ordem finalizada. Reabra primeiro.',
            HTTP_STATUS_CODES.BAD_REQUEST,
            'CANCELAMENTO_INVALIDO'
          )
        }

        // Não permite que uma ordem finalizada seja colocada em pendente
        if (status === 'Pendente' && ordemLock.status === 'Finalizada') {
          throw new AppError(
            'Não é possível colocar em andamento uma ordem já finalizada. Reabra primeiro.',
            HTTP_STATUS_CODES.BAD_REQUEST,
            'EM_ANDAMENTO_INVALIDO'
          )
        }

        const validaOrdem = await prisma.ordemCompra.findUnique({
          where: { id: idOrdem },
          include: {
            itens: true,
            fornecedor: true,
          },
        })

        // Finaliza a ordem e dá entrada no estoque
        if (status === 'Finalizada' && ordemLock.status !== 'Cancelada') {
          await prisma.ordemCompra.update({
            where: { id: idOrdem },
            data: { status: status },
          })

          const servico = new EntradaEstoqueServico()
          await servico.executar(validaOrdem, prisma)

          return await prisma.ordemCompra.findUnique({
            where: { id: idOrdem },
            include: {
              itens: true,
              fornecedor: true,
              usuario: { select: { nome: true } },
            },
          })
        }

        // Alterando a ordem para Realizada, assim revertendo o estoque
        if (status === 'Realizada' && ordemLock.status === 'Finalizada') {
          await prisma.ordemCompra.update({
            where: { id: idOrdem },
            data: { status: status },
          })

          // Reversão de estoque com ordenação de itens para prevenir deadlock
          const itensOrdenados = [...validaOrdem.itens].sort(
            (a, b) => a.produtoId - b.produtoId
          )

          for (const item of itensOrdenados) {
            await prisma.$executeRaw`
              UPDATE produtos
              SET estoque = estoque - ${Number(item.quantidade)}
              WHERE id = ${item.produtoId}
            `

            await prisma.estoque.create({
              data: {
                produtoId: item.produtoId,
                quantidade: -Number(item.quantidade),
                tipo: 'SAIDA',
                origem: 'REVERSAO_ORDEM',
                origemId: idOrdem,
                usuarioId: Number(usuarioId),
              },
            })
          }

          return await prisma.ordemCompra.findUnique({
            where: { id: idOrdem },
            include: {
              itens: true,
              fornecedor: true,
              usuario: { select: { nome: true } },
            },
          })
        }

        // Alteração simples de status (ex: para Pendente ou Cancelada a partir de Realizada)
        await prisma.ordemCompra.update({
          where: { id: idOrdem },
          data: { status: status },
        })

        return await prisma.ordemCompra.findUnique({
          where: { id: idOrdem },
          include: {
            itens: true,
            fornecedor: true,
            usuario: { select: { nome: true } },
          },
        })
      })
    } catch (error) {
      throw error
    }
  }
}

export { EditarOrdemCompraServico }
