import { Router } from 'express'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { AlertaControlador } from '../controlador/alerta/alertaControlador.js'

const rotas = Router()

rotas.get(
  '/alertas',
  autenticadorMiddleware,
  new AlertaControlador().listar
)
rotas.patch(
  '/alertas/:id/resolver',
  autenticadorMiddleware,
  new AlertaControlador().resolver
)

export { rotas as alertaRotas }
