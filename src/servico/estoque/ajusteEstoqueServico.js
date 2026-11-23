import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import { AppError } from '../../error/appError.js'
import prismaCliente from '../../prisma/index.js'

class AjusteEstoqueServico {
  async executar(produtoId, quantidade, usuarioId, tipo) {
    return prismaCliente.$transaction(async (prisma) => {
      const idProduto = Number(produtoId)
      const idUsuario = Number(usuarioId)
      const qtdNumero = Number(quantidade)

      if (isNaN(idProduto) || isNaN(idUsuario) || isNaN(qtdNumero) || qtdNumero <= 0) {
        throw new AppError(
          'Dados inválidos para ajuste de estoque',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'DADOS_INVALIDOS'
        )
      }

      // 1. Lock pessimista no produto (FOR UPDATE) para serializar ajustes concorrentes
      const [produto] = await prisma.$queryRaw`
        SELECT id, nome, estoque 
        FROM produtos
        WHERE id = ${idProduto}
        FOR UPDATE
      `

      if (!produto) {
        throw new AppError(
          'Produto não encontrado',
          HTTP_STATUS_CODES.NOT_FOUND,
          'PRODUTO_NO_FOUND'
        )
      }

      if (tipo === 'SAIDA' && Number(produto.estoque) < qtdNumero) {
        throw new AppError(
          'Estoque insuficiente',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'ESTOQUE_INSUFICIENTE'
        )
      }

      // 2. Valida usuário
      const usuario = await prisma.usuario.findUnique({
        where: { id: idUsuario },
      })

      if (!usuario) {
        throw new AppError(
          'Usuário não encontrado',
          HTTP_STATUS_CODES.NOT_FOUND,
          'CLIENTE_NOT_FOUND'
        )
      }

      // 3. Atualização atômica condicional no Postgres
      if (tipo === 'SAIDA') {
        const rows = await prisma.$executeRaw`
          UPDATE produtos
          SET estoque = estoque - ${qtdNumero}
          WHERE id = ${idProduto} AND estoque >= ${qtdNumero}
        `
        if (rows === 0) {
          throw new AppError(
            'Estoque insuficiente',
            HTTP_STATUS_CODES.BAD_REQUEST,
            'ESTOQUE_INSUFICIENTE'
          )
        }
      } else {
        await prisma.$executeRaw`
          UPDATE produtos
          SET estoque = estoque + ${qtdNumero}
          WHERE id = ${idProduto}
        `
      }

      // 4. Cria histórico de movimentação
      await prisma.estoque.create({
        data: {
          produtoId: idProduto,
          quantidade: qtdNumero,
          tipo: tipo,
          origem: 'AJUSTE',
          origemId: idUsuario,
          usuarioId: idUsuario,
        },
      })

      return {
        sucesso: true,
        mensagem: `Ajuste de ${tipo} do estoque realizado com sucesso`,
      }
    })
  }
}

export { AjusteEstoqueServico }
