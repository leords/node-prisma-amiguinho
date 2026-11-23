import { Router } from 'express'
import { BuscarCLienteDeliveryControlador } from '../controlador/clienteDelivery/buscarClienteDeliveryControlador.js'
import { LerClienteDeliveryControlador } from '../controlador/clienteDelivery/lerClienteDeliveryControlador.js'
import { CriarClienteDeliveryControlador } from '../controlador/clienteDelivery/criarClienteDeliveryControlador.js'
import { AtualizarClienteDeliveryControlador } from '../controlador/clienteDelivery/atualizarClienteDeliveryControlador.js'
import { AlternarStatusClienteDeliveryControlador } from '../controlador/clienteDelivery/alternarStatusClienteDeliveryControlador.js'
import { nivelAcessoMiddleware } from '../middleware/nivelAcessoMiddleware.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'

const rotas = Router()

rotas.post(
  '/criar-cliente-delivery',
  autenticadorMiddleware,
  new CriarClienteDeliveryControlador().tratar
)

rotas.put(
  '/atualizar-cliente-delivery/:id',
  autenticadorMiddleware,
  new AtualizarClienteDeliveryControlador().tratar
)

rotas.patch(
  '/status-cliente-delivery/:id',
  autenticadorMiddleware,
  new AlternarStatusClienteDeliveryControlador().tratar
)

rotas.post(
  '/coletar-clientes-delivery',
  new BuscarCLienteDeliveryControlador().tratar
)
rotas.get(
  '/ler-clientes-delivery',
  autenticadorMiddleware,
  new LerClienteDeliveryControlador().tratar
)

export { rotas as clienteDeliveryRotas }
