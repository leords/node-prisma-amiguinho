import prismaCliente from '../../prisma/index.js'
import { SaidaEstoqueServico } from '../estoque/saida/saidaEstoqueServico.js'

class criarPedidoExternoServico {
  async executar(listaPedidos) {
    try {
      // Deduplica pedidos com mesmo UUID dentro do próprio lote recebido
      const mapaUnicos = new Map()
      for (const pedido of listaPedidos) {
        if (pedido?.uuid && !mapaUnicos.has(pedido.uuid)) {
          mapaUnicos.set(pedido.uuid, pedido)
        }
      }

      const pedidosSemDuplicataLocal = Array.from(mapaUnicos.values())
      const uuids = pedidosSemDuplicataLocal.map((pedido) => pedido.uuid).sort()

      if (uuids.length === 0) {
        return { enviados: [] }
      }

      // Força uma conexão com o banco antes do transaction.
      await prismaCliente.$queryRaw`SELECT 1`

      // Instanciando o SaidaEstoque fora do for.
      const estoqueServico = new SaidaEstoqueServico()
      const pedidosCriados = []

      await prismaCliente.$transaction(async (prisma) => {
        // Advisory locks em ordem determinística para impedir corrida entre lotes paralelos com mesmos UUIDs
        for (const uuid of uuids) {
          await prisma.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`pedido-externo:${uuid}`}))`
        }

        // Busca os pedidos que já existem no banco dentro da transação protegida pelo lock
        const pedidosExistentes = await prisma.pedidoExterno.findMany({
          where: {
            uuid: {
              in: uuids,
            },
          },
          select: {
            uuid: true,
          },
        })

        const uuidExistentes = new Set(
          pedidosExistentes.map((pedido) => pedido.uuid)
        )

        const pedidosValidos = pedidosSemDuplicataLocal.filter(
          (pedido) => !uuidExistentes.has(pedido.uuid)
        )

        for (const pedido of pedidosValidos) {
          const totalPedido = pedido.itens.reduce((acc, item) => {
            return acc + Number(item.quantidade) * Number(item.valorUnit)
          }, 0)

          const pedidoEnviado = await prisma.pedidoExterno.create({
            data: {
              uuid: pedido.uuid,
              tipo: 'externo',
              status: 'pendente',
              clienteId: Number(pedido.clienteId),
              formaPagamentoId: Number(pedido.formaPagamentoId),
              vendedor: pedido.vendedor,
              total: Number(totalPedido),
              data: new Date(pedido.data),
              usuarioId: pedido.usuarioId,
              itens: {
                createMany: {
                  data: pedido.itens.map((item) => ({
                    produtoId: item.produtoId,
                    quantidade: item.quantidade,
                    valorUnit: item.valorUnit,
                    valorTotal: item.valorUnit * item.quantidade,
                  })),
                },
              },
            },
          })

          await estoqueServico.executar(pedidoEnviado.id, 'externo', prisma)

          pedidosCriados.push({
            clienteId: pedidoEnviado.clienteId,
            uuid: pedidoEnviado.uuid,
          })
        }
      })

      return {
        enviados: pedidosCriados,
      }
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { criarPedidoExternoServico }
