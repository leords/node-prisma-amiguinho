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

export { rotas as custoInternoRotas }
