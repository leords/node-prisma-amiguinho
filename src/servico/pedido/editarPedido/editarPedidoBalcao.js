import { HTTP_STATUS_CODES } from '../../../config/httpStatusCodes.js'
import { AppError } from '../../../error/appError.js'
import prismaCliente from '../../../prisma/index.js'

class EditarPedidoBalcao {
  async executar(uuid, formasPagamentos, dados) {
    try {
      return await prismaCliente.$transaction(async (tx) => {
        // 1. Lock pessimista para serializar edições concorrentes e validar existência
        const [pedidoLock] = await tx.$queryRaw`
          SELECT id, status
          FROM "PedidoBalcao"
          WHERE uuid = ${uuid}
          FOR UPDATE
        `

        if (!pedidoLock) {
          throw new AppError(
            'Pedido balcão não encontrado',
            HTTP_STATUS_CODES.NOT_FOUND,
            'EDITAR_PEDIDO_NOT_FOUND'
          )
        }

        const data = {}

        if (Array.isArray(dados) && dados.length > 0) {
          const itensFormatados = dados.map((item, index) => {
            const produtoId = Number(item.produtoId ?? item.produto?.id)
            const quantidade = Number(item.quantidade)
            const valorUnit = Number(item.valorUnit)

            if (
              !Number.isFinite(produtoId) ||
              !Number.isFinite(quantidade) ||
              !Number.isFinite(valorUnit) ||
              quantidade < 0
            ) {
              throw new AppError(
                `Item ${index + 1} possui campos inválidos`,
                HTTP_STATUS_CODES.BAD_REQUEST,
                'ITEM_INVALIDO'
              )
            }

            return {
              produtoId,
              quantidade,
              valorUnit,
              valorTotal: quantidade * valorUnit,
            }
          })

          const total = itensFormatados.reduce(
            (acc, item) => acc + item.valorTotal,
            0
          )

          data.total = Number(total.toFixed(2))
          data.itens = {
            deleteMany: {},
            createMany: {
              data: itensFormatados,
            },
          }
        }

        if (Array.isArray(formasPagamentos)) {
          const pagamentosFormatados = formasPagamentos.map((p, index) => {
            const formaPagamentoId = Number(
              p.formaPagamentoId ?? p.idFormaPagamentoParcial
            )
            const valor = Number(
              p.valor ?? p.valorParcialFormaPagamento ?? 0
            )

            if (!Number.isFinite(formaPagamentoId) || !Number.isFinite(valor)) {
              throw new AppError(
                `Pagamento ${index + 1} possui campos inválidos`,
                HTTP_STATUS_CODES.BAD_REQUEST,
                'PAGAMENTO_INVALIDO'
              )
            }

            return {
              formaPagamentoId,
              valor,
            }
          })

          data.pagamentos = {
            deleteMany: {},
            createMany: {
              data: pagamentosFormatados,
            },
          }
        }

        return await tx.pedidoBalcao.update({
          where: { uuid },
          data,
          include: {
            itens: {
              include: {
                produto: true,
              },
            },
            pagamentos: {
              include: {
                formaPagamento: true,
              },
            },
          },
        })
      })
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { EditarPedidoBalcao }
