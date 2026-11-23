import { Router } from 'express'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { QuilometragemControlador } from '../controlador/frota/quilometragemControlador.js'
import { AbastecimentoControlador } from '../controlador/frota/abastecimentoControlador.js'
import { ManutencaoControlador } from '../controlador/frota/manutencaoControlador.js'
import { VencimentoControlador } from '../controlador/frota/vencimentoControlador.js'
import { DashboardFrotaControlador } from '../controlador/frota/dashboardFrotaControlador.js'

const rotas = Router()

// Quilometragem e Rotas
rotas.post(
  '/frota/quilometragens',
  autenticadorMiddleware,
  new QuilometragemControlador().registrar
)
rotas.get(
  '/frota/quilometragens',
  autenticadorMiddleware,
  new QuilometragemControlador().listar
)

// Abastecimentos
rotas.post(
  '/frota/abastecimentos',
  autenticadorMiddleware,
  new AbastecimentoControlador().registrar
)
rotas.get(
  '/frota/abastecimentos',
  autenticadorMiddleware,
  new AbastecimentoControlador().listar
)

// Manutenções Corretivas e Gerais
rotas.post(
  '/frota/manutencoes',
  autenticadorMiddleware,
  new ManutencaoControlador().registrar
)
rotas.get(
  '/frota/manutencoes',
  autenticadorMiddleware,
  new ManutencaoControlador().listar
)

// Manutenções Preventivas Programadas
rotas.post(
  '/frota/manutencoes-programadas',
  autenticadorMiddleware,
  new ManutencaoControlador().criarProgramada
)
rotas.get(
  '/frota/manutencoes-programadas',
  autenticadorMiddleware,
  new ManutencaoControlador().listarProgramada
)
rotas.patch(
  '/frota/manutencoes-programadas/:id/realizar',
  autenticadorMiddleware,
  new ManutencaoControlador().realizarProgramada
)

// Empresas Mecânicas / Prestadoras de Manutenção
rotas.post(
  '/frota/empresas-manutencao',
  autenticadorMiddleware,
  new ManutencaoControlador().criarEmpresa
)
rotas.get(
  '/frota/empresas-manutencao',
  autenticadorMiddleware,
  new ManutencaoControlador().listarEmpresas
)

// Vencimentos de Documentos e Seguros
rotas.post(
  '/frota/vencimentos',
  autenticadorMiddleware,
  new VencimentoControlador().criar
)
rotas.get(
  '/frota/vencimentos',
  autenticadorMiddleware,
  new VencimentoControlador().listar
)

// Dashboard e Relatórios
rotas.get(
  '/frota/dashboard',
  autenticadorMiddleware,
  new DashboardFrotaControlador().dashboard
)
rotas.get(
  '/frota/relatorios',
  autenticadorMiddleware,
  new DashboardFrotaControlador().relatorios
)

export { rotas as frotaRotas }
