import { Router } from 'express'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { ComodatoControlador } from '../controlador/comodato/comodatoControlador.js'

const rotas = Router()

// Equipamentos em Comodato (Freezers, Mesas, Cadeiras, Chopeiras)
rotas.post(
  '/comodatos/equipamentos',
  autenticadorMiddleware,
  new ComodatoControlador().cadastrarEquipamento
)
rotas.get(
  '/comodatos/equipamentos',
  autenticadorMiddleware,
  new ComodatoControlador().listarEquipamentos
)

// Contratos de Comodato e Movimentações
rotas.post(
  '/comodatos',
  autenticadorMiddleware,
  new ComodatoControlador().criarComodato
)
rotas.get(
  '/comodatos',
  autenticadorMiddleware,
  new ComodatoControlador().listarComodatos
)
rotas.post(
  '/comodatos/:id/movimentos',
  autenticadorMiddleware,
  new ComodatoControlador().adicionarMovimento
)
rotas.patch(
  '/comodatos/:id/fechar',
  autenticadorMiddleware,
  new ComodatoControlador().fecharComodato
)
rotas.get(
  '/comodatos/:id/termo',
  autenticadorMiddleware,
  new ComodatoControlador().gerarTermo
)

export { rotas as comodatoRotas }
