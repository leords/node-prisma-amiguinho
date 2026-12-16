import { Router } from 'express'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { CustoInternoControlador } from '../controlador/custoInterno/custoInternoControlador.js'

const rotas = Router()

rotas.post(
  '/custos-internos',
  autenticadorMiddleware,
  new CustoInternoControlador().registrar
)
rotas.get(
  '/custos-internos',
  autenticadorMiddleware,
  new CustoInternoControlador().listar
)
rotas.patch(
  '/custos-internos/:id/cancelar',
  autenticadorMiddleware,
  new CustoInternoControlador().cancelar
)

export { rotas as custoInternoRotas }
