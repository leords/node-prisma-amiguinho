import { HTTP_STATUS_CODES } from '../../../config/httpStatusCodes.js'
import { AppError } from '../../../error/appError.js'

class SaidaEstoqueBalcao {
  async executar(pedidoId, prisma) {
    // 1. Bloqueia o pedido com lock pessimista (FOR UPDATE) para serializar requisições concorrentes
    const [pedidoLock] = await prisma.$queryRaw`
      SELECT id, status, "usuarioId", tipo 
      FROM "PedidoBalcao"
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

    if (pedidoLock.status === 'finalizado') {
      throw new AppError(
        'Pedido já processado',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'PEDIDO_JA_PROCESSADO'
      )
    }

    const itens = await prisma.itemPedidoBalcao.findMany({
      where: { pedidoId: pedidoId },
    })

    // 2. Ordena os itens por produtoId ascendente para prevenir deadlocks no Postgres
    const itensOrdenados = [...itens].sort((a, b) => a.produtoId - b.produtoId)

    for (const item of itensOrdenados) {
      // 3. Bloqueia a linha do produto no banco com FOR UPDATE
      const [produto] = await prisma.$queryRaw`
        SELECT id, nome, estoque, quantidade 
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

      const qtdEmbalagem = Number(produto.quantidade)
      if (!qtdEmbalagem || qtdEmbalagem <= 0) {
        throw new AppError(
          `Quantidade por embalagem inválida do produto: ${produto.nome}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'QUANTIDADE_INVALIDA'
        )
      }

      // Transformando UND em caixa
      const quantidadeTransformada = item.quantidade / qtdEmbalagem

      if (Number(produto.estoque) < quantidadeTransformada) {
        throw new AppError(
          `Estoque insuficiente do produto: ${produto.nome}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'QUANTIDADE_NOT_FOUND'
        )
      }

      // 4. Débito atômico condicional no Postgres garantindo estoque não negativo
      const linhasAfetadas = await prisma.$executeRaw`
        UPDATE produtos
        SET estoque = estoque - ${quantidadeTransformada}
        WHERE id = ${item.produtoId} AND estoque >= ${quantidadeTransformada}
      `

      if (linhasAfetadas === 0) {
        throw new AppError(
          `Estoque insuficiente do produto: ${produto.nome}`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'QUANTIDADE_NOT_FOUND'
        )
      }

      // 5. Registra a movimentação no histórico de estoque
      await prisma.estoque.create({
        data: {
          produtoId: item.produtoId,
          tipo: 'SAIDA',
          quantidade: -quantidadeTransformada,
          origem: pedidoLock.tipo || 'balcao',
          origemId: pedidoId,
          usuarioId: pedidoLock.usuarioId,
        },
      })
    }

    // 6. Atualiza o status do pedido para finalizado
    return await prisma.pedidoBalcao.update({
      where: { id: pedidoId },
      data: { status: 'finalizado' },
    })
  }
}

export { SaidaEstoqueBalcao }
