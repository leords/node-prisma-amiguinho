// src/jobs/index.js
import cron from 'node-cron'
import { executarResumoDiario } from './resumoDiario.js'
import { executarAlertaPositivacao } from './alertaPositivacao.js'
import { executarSugestaoVendedor } from './sugestaoVendedor.js'

export function iniciarJobs() {
  console.log('[JOBS] Registrando tarefas agendadas...')

  const timezoneSP = { timezone: 'America/Sao_Paulo' }

  // 1. Resumo executivo diário — todo dia às 18:00
  cron.schedule(
    '0 18 * * *',
    async () => {
      console.log('[CRON] Disparando resumo diário (18:00)...')
      await executarResumoDiario()
    },
    timezoneSP
  )

  // 2. Alerta de positivação — todo dia às 19:00
  cron.schedule(
    '0 19 * * *',
    async () => {
      console.log('[CRON] Disparando alerta de positivação (19:00)...')
      await executarAlertaPositivacao()
    },
    timezoneSP
  )

  const evolutionAtivo = process.env.EVOLUTION_ATIVO === 'true'

  // 3. Sugestão para vendedores — segunda a sábado às 07:30 (somente se Evolution estiver ativo)
  if (evolutionAtivo) {
    cron.schedule(
      '30 7 * * 1-6',
      async () => {
        console.log('[CRON] Disparando sugestão para vendedores (07:30)...')
        await executarSugestaoVendedor()
      },
      timezoneSP
    )
  }

  console.log('[JOBS] Agendamentos ativos:')
  console.log('  → Resumo diário (IA):    18:00 todos os dias')
  console.log('  → Alerta positivação (IA): 19:00 todos os dias')
  if (evolutionAtivo) {
    console.log('  → Roteiro vendedores (IA): 07:30 (Seg a Sáb)')
  } else {
    console.log('  → WhatsApp / Evolution:  DESATIVADO (EVOLUTION_ATIVO !== true)')
  }
}
