import { HTTP_STATUS_CODES } from '../../../config/httpStatusCodes.js'
import { AppError } from '../../../error/appError.js'

class SaidaEstoqueExterno {
  async executar(pedidoId, prisma) {
    // 1. Bloqueia o pedido externo com lock pessimista (FOR UPDATE)
    const [pedidoLock] = await prisma.$queryRaw`
      SELECT id, status, "usuarioId", tipo 
      FROM "PedidoExterno"
      WHERE id = ${pedidoId}
      FOR UPDATE
    `

    if (!pedidoLock) {
      throw new AppError(
        'Pedido não encontrado',
        HTTP_STATUS_CODES.NOT_FOUND,
        'PEDIDO_NOT_FOUND'
      )
    }

    // Verifica se a saída de estoque para este pedido já foi processada anteriormente
    const saidaExistente = await prisma.estoque.findFirst({
      where: {
        origemId: pedidoId,
        origem: pedidoLock.tipo || 'externo',
        tipo: 'SAIDA',
      },
    })

    if (saidaExistente || pedidoLock.status === 'finalizado' || pedidoLock.status === 'carregado') {
      throw new AppError(
        'Pedido já processado',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'PEDIDO_JA_PROCESSADO'
      )
    }

    const itens = await prisma.itemPedidoExterno.findMany({
      where: { pedidoId: pedidoId },
    })

    // 2. Ordena os itens por produtoId ascendente para prevenir deadlocks
    const itensOrdenados = [...itens].sort((a, b) => a.produtoId - b.produtoId)

    for (const item of itensOrdenados) {
      // 3. Bloqueia a linha do produto no banco com FOR UPDATE
      const [produto] = await prisma.$queryRaw`
        SELECT id, nome, estoque 
        FROM produtos
        WHERE id = ${item.produtoId}
        FOR UPDATE
      `

      if (!produto) {
        throw new AppError(
          `Produto não encontrado: ${item.produtoId}`,
          HTTP_STATUS_CODES.NOT_FOUND,
          'PRODUTO_NOT_FOUND'
        )
      }

      const qtdPedida = Number(item.quantidade)

      if (Number(produto.estoque) < qtdPedida) {
        throw new AppError(
          `Estoque insuficiente do produto: ${produto.nome}. Disponível: ${produto.estoque}, Solicitado: ${qtdPedida}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'QUANTIDADE_NOT_FOUND'
        )
      }

      // 4. Débito atômico no estoque do produto garantindo não negatividade
      const linhasAfetadas = await prisma.$executeRaw`
        UPDATE produtos
        SET estoque = estoque - ${qtdPedida}
        WHERE id = ${item.produtoId} AND estoque >= ${qtdPedida}
      `

      if (linhasAfetadas === 0) {
        throw new AppError(
          `Estoque insuficiente do produto: ${produto.nome}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'QUANTIDADE_NOT_FOUND'
        )
      }

      // 5. Registra movimentação de saída
      await prisma.estoque.create({
        data: {
          produtoId: item.produtoId,
          tipo: 'SAIDA',
          quantidade: -qtdPedida,
          origem: pedidoLock.tipo || 'externo',
          origemId: pedidoId,
          usuarioId: pedidoLock.usuarioId,
        },
      })
    }

    // 6. Assegura que o status do pedido seja 'pendente' (só passa a 'carregado' ao ser vinculado a uma Carga)
    return await prisma.pedidoExterno.update({
      where: { id: pedidoId },
      data: { status: 'pendente' },
    })
  }
}

export { SaidaEstoqueExterno }
