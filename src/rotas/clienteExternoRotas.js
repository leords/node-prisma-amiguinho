import { Router } from 'express'
import { BuscarClienteExternoControlador } from '../controlador/clienteExterno/buscarClienteExternoControlador.js'
import { LerClienteExternoControlador } from '../controlador/clienteExterno/lerClienteExternoControlador.js'
import { CriarClienteExternoControlador } from '../controlador/clienteExterno/criarClienteExternoControlador.js'
import { AtualizarClienteExternoControlador } from '../controlador/clienteExterno/atualizarClienteExternoControlador.js'
import { AlternarStatusClienteExternoControlador } from '../controlador/clienteExterno/alternarStatusClienteExternoControlador.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'

const rotas = Router()

rotas.post(
  '/criar-cliente-externo',
  autenticadorMiddleware,
  new CriarClienteExternoControlador().tratar
)

rotas.put(
  '/atualizar-cliente-externo/:id',
  autenticadorMiddleware,
  new AtualizarClienteExternoControlador().tratar
)

rotas.patch(
  '/status-cliente-externo/:id',
  autenticadorMiddleware,
  new AlternarStatusClienteExternoControlador().tratar
)

rotas.get(
  '/ler-clientes-externo',
  autenticadorMiddleware,
  new LerClienteExternoControlador().tratar
)

// Rota legada para sincronização manual caso necessário
rotas.post(
  '/coletar-clientes-externo',
  new BuscarClienteExternoControlador().tratar
)

export { rotas as clienteExternoRotas }
