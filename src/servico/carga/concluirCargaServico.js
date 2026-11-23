import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_CARGA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'

class ConcluirCargaServico {
  async executar({ id }) {
    const cargaId = Number(id)

    if (isNaN(cargaId)) {
      throw new AppError(
        ERRO_MSG_CARGA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    const resultado = await prismaCliente.$transaction(async (prisma) => {
      // 1. Lock pessimista na Carga (FOR UPDATE) para serializar conclusões concorrentes
      const [cargaLock] = await prisma.$queryRaw`
        SELECT id, status 
        FROM cargas
        WHERE id = ${cargaId}
        FOR UPDATE
      `

      if (!cargaLock) {
        throw new AppError(
          ERRO_MSG_CARGA.NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'CARGA_NOT_FOUND'
        )
      }

      if (cargaLock.status === 'finalizada') {
        throw new AppError(
          'Esta carga já foi finalizada',
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CARGA_JA_FINALIZADA'
        )
      }

      // 2. Altera o status da carga para 'finalizada' de forma atômica
      const cargaAtualizada = await prisma.carga.update({
        where: { id: cargaId },
        data: { status: 'finalizada' },
        include: {
          veiculo: true,
          motorista: true,
          usuario: {
            select: { id: true, nome: true, usuario: true },
          },
          pedidos: {
            include: {
              cliente: true,
              formaPagamento: true,
              itens: {
                include: {
                  produto: true,
                },
              },
            },
          },
        },
      })

      // 2.1 Garante que os pedidos não devolvidos nem cancelados da carga fiquem como 'entregue'
      await prisma.pedidoExterno.updateMany({
        where: {
          cargaId: cargaId,
          status: 'carregado',
        },
        data: {
          status: 'entregue',
        },
      })

      // 3. Identifica pedidos entregues com forma de pagamento no VALE (lidos de forma transacional consistente)
      const pedidosVale = (cargaAtualizada.pedidos || []).filter((p) => {
        const statusPed = String(p.status || '').toLowerCase()
        if (statusPed === 'devolvido' || statusPed === 'cancelado') {
          return false
        }

        const nomeForma = (p.formaPagamento?.nome || '').toUpperCase()
        const tipoForma = (p.formaPagamento?.tipo || '').toUpperCase()
        return nomeForma.includes('VALE') || tipoForma.includes('VALE')
      })

      // 4. Criação idempotente de pendências para pedidos no VALE
      const pendenciasCriadas = []
      for (const pedido of pedidosVale) {
        if (!pedido.clienteId) continue

        const pendenciaExistente = await prisma.pendencia.findFirst({
          where: { pedidoId: pedido.id },
        })

        if (!pendenciaExistente) {
          const dataVencimento = new Date()
          dataVencimento.setDate(dataVencimento.getDate() + 7)

          const novaPendencia = await prisma.pendencia.create({
            data: {
              pedidoId: pedido.id,
              clienteId: pedido.clienteId,
              valor: Number(pedido.total || 0),
              valorPago: 0,
              status: 'aberta',
              dataVencimento,
            },
          })
          pendenciasCriadas.push(novaPendencia)
        }
      }

      // 5. Identifica pedidos entregues com forma de pagamento no BOLETO
      const pedidosBoleto = (cargaAtualizada.pedidos || []).filter((p) => {
        const statusPed = String(p.status || '').toLowerCase()
        if (statusPed === 'devolvido' || statusPed === 'cancelado') {
          return false
        }

        const nomeForma = (p.formaPagamento?.nome || '').toUpperCase()
        const tipoForma = (p.formaPagamento?.tipo || '').toUpperCase()
        return nomeForma.includes('BOLETO') || tipoForma.includes('BOLETO')
      })

      // 6. Criação idempotente de pagamentoBoleto para pedidos no BOLETO
      const boletosCriados = []
      for (const pedido of pedidosBoleto) {
        const boletoExistente = await prisma.pagamentoBoleto.findFirst({
          where: { pedidoExternoId: pedido.id },
        })

        if (!boletoExistente) {
          const novoBoleto = await prisma.pagamentoBoleto.create({
            data: {
              pedidoExternoId: pedido.id,
              valor: Number(pedido.total || 0),
              status: 'pendente',
            },
          })
          boletosCriados.push(novoBoleto)
        }
      }

      return {
        ...cargaAtualizada,
        pendenciasGeradas: pendenciasCriadas.length,
        pendencias: pendenciasCriadas,
        boletosGerados: boletosCriados.length,
        boletos: boletosCriados,
      }
    })

    return resultado
  }
}

export { ConcluirCargaServico }
