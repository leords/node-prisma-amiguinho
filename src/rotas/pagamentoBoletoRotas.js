import { Router } from 'express'
import { ListarPagamentoBoletoControlador } from '../controlador/pagamentoBoleto/listarPagamentoBoletoControlador.js'
import { BaixarPagamentoBoletoControlador } from '../controlador/pagamentoBoleto/baixarPagamentoBoletoControlador.js'
import { CancelarPagamentoBoletoControlador } from '../controlador/pagamentoBoleto/cancelarPagamentoBoletoControlador.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'

const rotas = Router()

rotas.get(
  '/pagamentos-boletos',
  autenticadorMiddleware,
  new ListarPagamentoBoletoControlador().tratar
)

rotas.patch(
  '/pagamentos-boletos/:id/baixar',
  autenticadorMiddleware,
  new BaixarPagamentoBoletoControlador().tratar
)

rotas.patch(
  '/pagamentos-boletos/:id/cancelar',
  autenticadorMiddleware,
  new CancelarPagamentoBoletoControlador().tratar
)

export { rotas as pagamentoBoletoRotas }
