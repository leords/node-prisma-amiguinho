import { Router } from 'express'
import { CriarPedidoControlador } from '../controlador/pedido/criarPedidoControlador.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { BuscarPedidoControlador } from '../controlador/pedido/buscarPedidoControlador.js'
import { BuscarFechamentoBalcaoDiaControlador } from '../controlador/pedido/buscarFechamentoBalcaoDiaControlador.js'
import { TicketMedioControlador } from '../controlador/pedido/ticketMedioControlador.js'
import { TopProdutoControlador } from '../controlador/pedido/topProdutoControlador.js'
import { LinhaTemporalControlador } from '../controlador/pedido/linhaTemporalControlador.js'
import { CancelarPedidoControlador } from '../controlador/pedido/cancelarPedidoControlador.js'
import { QuantidadePedidoControlador } from '../controlador/pedido/quantidadePedidoControlador.js'
import { TotalVendasPeriodoControlador } from '../controlador/pedido/totalVendasPeriodoControlador.js'
import { TotalPorFormaPagamentoControlador } from '../controlador/pedido/totalPorFormaPagamentoControlador.js'
import { RelatorioMixProdutosControlador } from '../controlador/pedido/relatorioMixProdutosControlador.js'
import { EditarPedidoControlador } from '../controlador/pedido/editarPedidoControlador.js'
import { buscarValeInternoControlador } from '../controlador/pedido/buscarValeInternoControlador.js'
import { BuscarFechamentoDeliveryDiaControlador } from '../controlador/pedido/buscarFechamentoDeliveryDiaControlador.js'
import { carregarPedidoDeliveryControlador } from '../controlador/pedido/carregarPedidoDeliveryControlador.js'
import { finalizarPedidoDeliveryControlador } from '../controlador/pedido/finalizarPedidoDeliveryControlador.js'
import { EditarPedidoBalcaoControlador } from '../controlador/pedido/editarPedidoBalcaoControlador.js'
import { criarpedidoExternoControlador } from '../controlador/pedido/criarPedidoExternoControlador.js'
import { DevolverPedidoExternoControlador } from '../controlador/pedido/devolverPedidoExternoControlador.js'
import { EntregarPedidoExternoControlador } from '../controlador/pedido/entregarPedidoExternoControlador.js'
import { RelatorioDevolucoesExternoControlador } from '../controlador/pedido/relatorioDevolucoesExternoControlador.js'
import { StatusPedidoControlador } from '../controlador/pedido/statusPedidoControlador.js'

const rotas = Router()

// novo pedido apenas para balcão e delivery.
rotas.post(
  '/novo-pedido/:setor',
  autenticadorMiddleware,
  new CriarPedidoControlador().tratar
)

// novo pedido apenas para descarga no app.
rotas.post(
  '/novo-pedido-app',
  autenticadorMiddleware,
  new criarpedidoExternoControlador().tratar
)

rotas.get(
  '/buscar-pedidos',
  autenticadorMiddleware,
  new BuscarPedidoControlador().tratar
)

rotas.get(
  '/buscar-vale-interno',
  autenticadorMiddleware,
  new buscarValeInternoControlador().tratar
)

rotas.get(
  '/buscar-fechamento-balcao-dia',
  autenticadorMiddleware,
  new BuscarFechamentoBalcaoDiaControlador().tratar
)

rotas.get(
  '/buscar-fechamento-delivery-dia',
  autenticadorMiddleware,
  new BuscarFechamentoDeliveryDiaControlador().tratar
)

rotas.get(
  '/ticket-medio/:setor',
  autenticadorMiddleware,
  new TicketMedioControlador().tratar
)

rotas.get(
  '/top-produtos/:setor',
  autenticadorMiddleware,
  new TopProdutoControlador().tratar
)

rotas.get(
  '/intervalo-temporal/:setor',
  autenticadorMiddleware,
  new LinhaTemporalControlador().tratar
)

rotas.patch(
  '/cancelar-pedido/:setor/:id',
  autenticadorMiddleware,
  new CancelarPedidoControlador().tratar
)

rotas.get(
  '/quantidade-pedidos/:setor',
  autenticadorMiddleware,
  new QuantidadePedidoControlador().tratar
)

rotas.get(
  '/total-vendas-periodo/:setor',
  autenticadorMiddleware,
  new TotalVendasPeriodoControlador().tratar
)

rotas.get(
  '/total-por-forma-pagamento/:setor',
  autenticadorMiddleware,
  new TotalPorFormaPagamentoControlador().tratar
)

rotas.get(
  '/relatorio-mix-produtos/:setor',
  autenticadorMiddleware,
  new RelatorioMixProdutosControlador().tratar
)

rotas.put(
  '/editar-pedido/:setor/:uuid',
  autenticadorMiddleware,
  new EditarPedidoControlador().tratar
)

rotas.put(
  '/editar-pedido-balcao/:uuid',
  autenticadorMiddleware,
  new EditarPedidoBalcaoControlador().tratar
)

// ROTAS ESPECIFICAS PARA DELIVERY

rotas.patch(
  '/carregar-pedido-delivery/:uuid',
  autenticadorMiddleware,
  new carregarPedidoDeliveryControlador().tratar
)

rotas.patch(
  '/finalizar-pedido-delivery/:uuid',
  autenticadorMiddleware,
  new finalizarPedidoDeliveryControlador().tratar
)

// ROTAS ESPECIFICAS PARA DEVOLUÇÃO E RELATÓRIOS EXTERNO


rotas.patch(
  '/pedidos/externo/:id/devolver',
  autenticadorMiddleware,
  new DevolverPedidoExternoControlador().tratar
)

rotas.patch(
  '/pedidos/externo/:id/entregar',
  autenticadorMiddleware,
  new EntregarPedidoExternoControlador().tratar
)

rotas.get(
  '/pedidos/externo/relatorio-devolucoes',
  autenticadorMiddleware,
  new RelatorioDevolucoesExternoControlador().tratar
)

rotas.get(
  '/status-pedido/:setor/:uuid',
  autenticadorMiddleware,
  new StatusPedidoControlador().tratar
)

export { rotas as pedidoRotas }
