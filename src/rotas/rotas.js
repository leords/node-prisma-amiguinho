import { Router } from 'express'
import { clienteDeliveryRotas } from './clienteDeliveryRotas.js'
import { clienteExternoRotas } from './clienteExternoRotas.js'
import { produtosRotas } from './produtoRotas.js'
import { formaPagamentoRotas } from './formaPagamentoRotas.js'
import { pedidoRotas } from './pedidoRotas.js'
import { usuarioRotas } from './usuarioRotas.js'
import { fechamentoRotas } from './fechamentoRotas.js'
import { movimentacaoRotas } from './movimentacaoRotas.js'
import { onlineRotas } from './online.js'
import { estoque } from './estoqueRotas.js'
import { fornecedorRotas } from './fornecedorRotas.js'
import { ordemCompraRotas } from './ordemCompraRotas.js'
import { caixasRotas } from './caixaRotas.js'
import { taxaDeliveryRotas } from './taxaDeliveryRotas.js'
import { socketRotas } from './socket.js'
import { deliveryRotas } from './deliveryRotas.js'
import { dashboardRotas } from './dashboardRotas.js'
import { localizacaoRotas } from './localizacao.js'
import { movimentacaopagamentosEletronicosRotas } from './movimentacaoPagamentosEletronicosRotas.js'
import { whatsappRotas } from './whatsappRotas.js'
import { motoristaRotas } from './motoristaRotas.js'
import { veiculoRotas } from './veiculoRotas.js'
import { cargaRotas } from './cargaRotas.js'
import { pendenciaRotas } from './pendenciaRotas.js'
import { pagamentoRotas } from './pagamentoRotas.js'
import { descontoRotas } from './descontoRotas.js'
import { pagamentoBoletoRotas } from './pagamentoBoletoRotas.js'
import { frotaRotas } from './frotaRotas.js'
import { comodatoRotas } from './comodatoRotas.js'
import { custoInternoRotas } from './custoInternoRotas.js'
import { alertaRotas } from './alertaRotas.js'

const rotas = Router()

rotas.use(clienteDeliveryRotas)
rotas.use(clienteExternoRotas)
rotas.use(produtosRotas)
rotas.use(formaPagamentoRotas)
rotas.use(pedidoRotas)
rotas.use(usuarioRotas)
rotas.use(fechamentoRotas)
rotas.use(movimentacaoRotas)
rotas.use(onlineRotas)
rotas.use(estoque)
rotas.use(fornecedorRotas)
rotas.use(ordemCompraRotas)
rotas.use(caixasRotas)
rotas.use(taxaDeliveryRotas)
rotas.use(socketRotas)
rotas.use(deliveryRotas)
rotas.use(dashboardRotas)
rotas.use(localizacaoRotas)
rotas.use(movimentacaopagamentosEletronicosRotas)
if (process.env.EVOLUTION_ATIVO === 'true') {
  rotas.use(whatsappRotas)
}
rotas.use(motoristaRotas)
rotas.use(veiculoRotas)
rotas.use(cargaRotas)
rotas.use(pendenciaRotas)
rotas.use(pagamentoRotas)
rotas.use(descontoRotas)
rotas.use(pagamentoBoletoRotas)
rotas.use(frotaRotas)
rotas.use(comodatoRotas)
rotas.use(custoInternoRotas)
rotas.use(alertaRotas)

export { rotas }


