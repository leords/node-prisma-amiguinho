import { Router } from 'express'
import { BuscarFormaPagamentControlador } from '../controlador/formaPagamento/buscarFormaPagamentoControlador.js'
import { LerFormaPagamentoBalcaoControlador } from '../controlador/formaPagamento/lerFormaPagamentoBalcaoControlador.js'
import { LerFormaPagamentoExternaControlador } from '../controlador/formaPagamento/lerFormaPagamentoExternaControlador.js'
import { LerFormasPagamentoControlador } from '../controlador/formaPagamento/lerFormasPagamentoControlador.js'
import { CriarFormaPagamentoControlador } from '../controlador/formaPagamento/criarFormaPagamentoControlador.js'
import { AtualizarFormaPagamentoControlador } from '../controlador/formaPagamento/atualizarFormaPagamentoControlador.js'
import { AlternarStatusFormaPagamentoControlador } from '../controlador/formaPagamento/alternarStatusFormaPagamentoControlador.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'

const rotas = Router()

// Rotas nativas de gestão (CRUD + Soft Delete)
rotas.get(
  '/ler-formas-pagamento',
  autenticadorMiddleware,
  new LerFormasPagamentoControlador().tratar
)

rotas.post(
  '/criar-forma-pagamento',
  autenticadorMiddleware,
  new CriarFormaPagamentoControlador().tratar
)

rotas.put(
  '/atualizar-forma-pagamento/:id',
  autenticadorMiddleware,
  new AtualizarFormaPagamentoControlador().tratar
)

rotas.patch(
  '/status-forma-pagamento/:id',
  autenticadorMiddleware,
  new AlternarStatusFormaPagamentoControlador().tratar
)

// Rotas legadas para compatibilidade de PDV e Apps
rotas.get(
  '/ler-formas-pagamento-balcao',
  autenticadorMiddleware,
  new LerFormaPagamentoBalcaoControlador().tratar
)

rotas.get(
  '/ler-formas-pagamento-externa',
  autenticadorMiddleware,
  new LerFormaPagamentoExternaControlador().tratar
)

rotas.get(
  '/buscar-formas-pagamento',
  autenticadorMiddleware,
  new BuscarFormaPagamentControlador().tratar
)

export { rotas as formaPagamentoRotas }
