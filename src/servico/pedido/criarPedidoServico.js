import { randomUUID } from 'crypto'
import {
  ERRO_MSG_PEDIDOS,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'
import { SaidaEstoqueServico } from '../estoque/saida/saidaEstoqueServico.js'

const JANELA_DUPLICIDADE_MS = {
  delivery: 30000, // 30 segundos para evitar duplo clique / retry de timeout
  externo: 30000,
  balcao: 5000, // Janela curta no balcão para não travar atendimentos rápidos em sequência
}

class CriarPedidoServico {
  // Função privada para gerar UUID v4
  #gerarUUID() {
    return randomUUID()
  }

  /**
   * Gera assinatura determinística dos itens (produto + quantidade) para detectar duplicatas idênticas
   */
  #assinaturaItens(itens = []) {
    return itens
      .map((item) => `${Number(item.produtoId)}:${Number(item.quantidade)}`)
      .sort()
      .join('|')
  }

  /**
   * Serializa requisições concorrentes com advisory lock transacional no PostgreSQL,
   * garante idempotência por UUID (se enviado) e bloqueia pedidos idênticos na janela de tempo.
   */
  async #adquirirTravaEValidarDuplicidade({
    prisma,
    setor,
    uuid,
    chaveLock,
    modelDelegate,
    whereRecente,
    total,
    itensSolicitados,
  }) {
    // 1. Advisory lock transacional impede duas requisições simultâneas de passarem juntas pela checagem
    await prisma.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${chaveLock}))`

    // 2. Se o cliente enviou UUID (chave de idempotência), retorna o pedido já criado se existir
    if (uuid) {
      const existentePorUuid = await modelDelegate.findUnique({
        where: { uuid },
        include: {
          itens: true,
        },
      })

      if (existentePorUuid) {
        return { pedidoExistente: existentePorUuid }
      }
    }

    // 3. Verifica se já existe pedido idêntico recente dentro da janela anti-duplicidade
    const janelaMs = JANELA_DUPLICIDADE_MS[setor] ?? 30000
    const dataLimite = new Date(Date.now() - janelaMs)

    const pedidosRecentes = await modelDelegate.findMany({
      where: {
        ...whereRecente,
        status: { not: 'cancelado' },
        data: { gte: dataLimite },
        total: {
          gte: total - 0.01,
          lte: total + 0.01,
        },
      },
      select: {
        id: true,
        itens: {
          select: {
            produtoId: true,
            quantidade: true,
          },
        },
      },
      orderBy: { data: 'desc' },
      take: 5,
    })

    const assinaturaSolicitada = this.#assinaturaItens(itensSolicitados)
    const duplicado = pedidosRecentes.some(
      (p) => this.#assinaturaItens(p.itens) === assinaturaSolicitada
    )

    if (duplicado) {
      throw new AppError(
        ERRO_MSG_PEDIDOS.PEDIDO_DUPLICADO,
        HTTP_STATUS_CODES.CONFLICT,
        'PEDIDO_DUPLICADO'
      )
    }

    return { pedidoExistente: null }
  }

  async executar(setor, dados) {
    try {
      // total calculado automaticamente
      const total = dados.itens.reduce((acc, item) => {
        return acc + item.quantidade * item.valorUnit
      }, 0)

      const uuidInformado =
        typeof dados.uuid === 'string' && dados.uuid.trim()
          ? dados.uuid.trim()
          : undefined

      if (setor === 'delivery') {
        // Força uma conexão com o banco antes do transaction.
        await prismaCliente.$queryRaw`SELECT 1`

        return await prismaCliente.$transaction(
          async (prisma) => {
            const clienteId = Number(dados.cliente)
            const formaPagamentoId = Number(dados.formaPagamentoId)
            const usuarioId = Number(dados.usuarioId)

            const { pedidoExistente } =
              await this.#adquirirTravaEValidarDuplicidade({
                prisma,
                setor,
                uuid: uuidInformado,
                chaveLock: `criar-pedido:delivery:${clienteId}:${usuarioId}`,
                modelDelegate: prisma.pedidoDelivery,
                whereRecente: {
                  clienteId,
                  formaPagamentoId,
                  usuarioId,
                },
                total,
                itensSolicitados: dados.itens,
              })

            if (pedidoExistente) {
              return pedidoExistente
            }

            const pedido = await prisma.pedidoDelivery.create({
              data: {
                ...(uuidInformado ? { uuid: uuidInformado } : {}),
                clienteId,
                formaPagamentoId,
                vendedor: dados.vendedor,
                usuarioId,
                total,

                itens: {
                  createMany: {
                    data: dados.itens.map((item) => ({
                      produtoId: item.produtoId,
                      quantidade: item.quantidade,
                      valorUnit: item.valorUnit,
                      valorTotal: item.valorUnit * item.quantidade,
                    })),
                  },
                },
              },
              include: {
                itens: true,
                cliente: true,
                formaPagamento: true,
              },
            })

            const estoqueServico = new SaidaEstoqueServico()
            // está sendo passado o transaction(prisma) por parametro.
            return await estoqueServico.executar(pedido.id, setor, prisma)
          },
          {
            timeout: 20000,
          }
        )
      } else if (setor === 'externo') {
        // Força uma conexão com o banco antes do transaction.
        await prismaCliente.$queryRaw`SELECT 1`

        return await prismaCliente.$transaction(
          async (prisma) => {
            const clienteId = Number(dados.cliente)
            const formaPagamentoId = Number(dados.formaPagamentoId)
            const usuarioId = Number(dados.usuarioId)

            const { pedidoExistente } =
              await this.#adquirirTravaEValidarDuplicidade({
                prisma,
                setor,
                uuid: uuidInformado,
                chaveLock: `criar-pedido:externo:${clienteId}:${usuarioId}`,
                modelDelegate: prisma.pedidoExterno,
                whereRecente: {
                  clienteId,
                  formaPagamentoId,
                  usuarioId,
                },
                total,
                itensSolicitados: dados.itens,
              })

            if (pedidoExistente) {
              return pedidoExistente
            }

            const pedido = await prisma.pedidoExterno.create({
              data: {
                uuid: uuidInformado || this.#gerarUUID(),
                data: new Date(),
                clienteId,
                formaPagamentoId,
                vendedor: dados.vendedor,
                usuarioId,
                total,

                itens: {
                  createMany: {
                    data: dados.itens.map((item) => ({
                      produtoId: item.produtoId,
                      quantidade: item.quantidade,
                      valorUnit: item.valorUnit,
                      valorTotal: item.valorUnit * item.quantidade,
                    })),
                  },
                },
              },
              include: {
                itens: true,
                cliente: true,
                formaPagamento: true,
              },
            })

            const estoqueServico = new SaidaEstoqueServico()
            await estoqueServico.executar(pedido.id, setor, prisma)

            return pedido
          },
          {
            timeout: 20000,
          }
        )
      } else if (setor === 'balcao') {
        const ehOrcamento =
          dados.status === 'orcamento' ||
          dados.pagamentos?.some(
            (p) =>
              Number(p.idFormaPagamentoParcial) === 24 ||
              String(p.nomeFormaPagamentoParcial || '')
                .toUpperCase()
                .includes('ORÇAMENTO') ||
              String(p.nomeFormaPagamentoParcial || '')
                .toUpperCase()
                .includes('ORCAMENTO')
          )

        // Força uma conexão com o banco antes do transaction.
        await prismaCliente.$queryRaw`SELECT 1`

        return await prismaCliente.$transaction(
          async (prisma) => {
            const usuarioId = Number(dados.usuarioId)
            const clienteBalcao = dados.cliente || null

            const { pedidoExistente } =
              await this.#adquirirTravaEValidarDuplicidade({
                prisma,
                setor,
                uuid: uuidInformado,
                chaveLock: `criar-pedido:balcao:${String(clienteBalcao || '').trim()}:${usuarioId}`,
                modelDelegate: prisma.pedidoBalcao,
                whereRecente: {
                  cliente: clienteBalcao,
                  usuarioId,
                },
                total,
                itensSolicitados: dados.itens,
              })

            if (pedidoExistente) {
              return pedidoExistente
            }

            const pedido = await prisma.pedidoBalcao.create({
              data: {
                ...(uuidInformado ? { uuid: uuidInformado } : {}),
                cliente: clienteBalcao,
                vendedor: dados.vendedor,
                nomeUsuario: dados.nomeUsuario,
                usuarioId,
                total,
                status: ehOrcamento
                  ? 'orcamento'
                  : dados.status || 'carregado',

                itens: {
                  createMany: {
                    data: dados.itens.map((item) => ({
                      produtoId: item.produtoId,
                      quantidade: item.quantidade,
                      valorUnit: item.valorUnit,
                      valorTotal: item.valorUnit * item.quantidade,
                    })),
                  },
                },
              },
              include: {
                itens: true,
                pagamentos: {
                  include: {
                    formaPagamento: true,
                  },
                },
              },
            })

            if (dados.pagamentos?.length >= 1) {
              // Aqui valida se as duas formas de pagamentos somadas são o mesmo que o total do pedido
              const totalPagamentos = dados.pagamentos.reduce(
                (acc, pagamento) =>
                  acc +
                  Number(
                    pagamento.valorParcialFormaPagamento ??
                      pagamento.valor ??
                      0
                  ),
                0
              )
              if (Math.abs(totalPagamentos - total) > 0.01) {
                throw new Error(
                  'A soma das formas de pagamento é diferente do total do pedido.'
                )
              }

              await prisma.pagamentoPedidoBalcao.createMany({
                data: dados.pagamentos.map((pagamento) => ({
                  pedidoId: pedido.id,
                  formaPagamentoId: Number(pagamento.idFormaPagamentoParcial),
                  valor: Number(
                    pagamento.valorParcialFormaPagamento ??
                      pagamento.valor ??
                      0
                  ),
                })),
              })
            }

            if (ehOrcamento) {
              // Orçamento não dá saída de estoque!
              return pedido
            }

            const estoqueServico = new SaidaEstoqueServico()
            // está sendo passado o transaction(prisma) por parametro.
            return await estoqueServico.executar(pedido.id, setor, prisma)
          },
          {
            timeout: 20000,
          }
        )
      } else {
        throw new Error(ERRO_MSG_PEDIDOS.SETOR)
      }
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { CriarPedidoServico }
