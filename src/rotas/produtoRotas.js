import { Router } from 'express'
import { BuscarProdutosAPIControlador } from '../controlador/produtos/buscarProdutosAPIControlador.js'
import { LerProdutosControlador } from '../controlador/produtos/lerProdutosControlador.js'
import { CriarProdutoControlador } from '../controlador/produtos/criarProdutoControlador.js'
import { AtualizarProdutoControlador } from '../controlador/produtos/atualizarProdutoControlador.js'
import { AlternarStatusProdutoControlador } from '../controlador/produtos/alternarStatusProdutoControlador.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { RelatorioProdutoControlador } from '../controlador/produtos/relatorioProdutoControlador.js'
import { RelatorioSTPControlador } from '../controlador/produtos/relatorioSaidaTotalProdutosControlador.js'

const rotas = Router()

rotas.post(
  '/criar-produto',
  autenticadorMiddleware,
  new CriarProdutoControlador().tratar
)

rotas.put(
  '/atualizar-produto/:id',
  autenticadorMiddleware,
  new AtualizarProdutoControlador().tratar
)

rotas.patch(
  '/status-produto/:id',
  autenticadorMiddleware,
  new AlternarStatusProdutoControlador().tratar
)

rotas.get(
  '/buscar-produtos',
  autenticadorMiddleware,
  new BuscarProdutosAPIControlador().tratar
)
rotas.get(
  '/ler-produtos',
  autenticadorMiddleware,
  new LerProdutosControlador().tratar
)

rotas.get(
  '/relatorio-produto/:setor/:produtoId',
  autenticadorMiddleware,
  new RelatorioProdutoControlador().tratar
)

rotas.get(
  '/relatorio-stp/:setor',
  //autenticadorMiddleware,
  new RelatorioSTPControlador().tratar
)

export { rotas as produtosRotas }
