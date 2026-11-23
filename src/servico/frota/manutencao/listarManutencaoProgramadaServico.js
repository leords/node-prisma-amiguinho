import prismaCliente from '../../../prisma/index.js'

class ListarManutencaoProgramadaServico {
  async executar({ veiculoId, status, ativo } = {}) {
    const where = {}

    if (veiculoId) {
      const idVeiculo = Number(veiculoId)
      if (!isNaN(idVeiculo)) where.veiculoId = idVeiculo
    }

    if (ativo !== undefined && ativo !== null) {
      where.ativo = String(ativo) === 'true'
    } else {
      where.ativo = true
    }

    const programadas = await prismaCliente.manutencaoProgramada.findMany({
      where,
      include: {
        veiculo: {
          select: {
            id: true,
            placa: true,
            modelo: true,
            marca: true,
            kmAtual: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    })

    const hoje = new Date()

    const resultado = await Promise.all(
      programadas.map(async (prog) => {
        // Busca KM de referência da última rota ou kmAtual do veículo
        const ultimaRota = await prismaCliente.quilometragem.findFirst({
          where: { veiculoId: prog.veiculoId },
          orderBy: { data: 'desc' },
          select: { kmFinal: true },
        })

        const kmReferencia = ultimaRota ? Number(ultimaRota.kmFinal) : Number(prog.veiculo.kmAtual || 0)
        const ultimaKmNum = prog.ultimaKm !== null ? Number(prog.ultimaKm) : 0

        // Cálculos de KM
        let proximaKm = null
        let restamKm = null
        if (prog.intervaloKm) {
          proximaKm = ultimaKmNum + Number(prog.intervaloKm)
          restamKm = proximaKm - kmReferencia
        }

        // Cálculos de Dias
        let proximaData = null
        let restamDias = null
        if (prog.intervaloDias && prog.ultimaData) {
          proximaData = new Date(prog.ultimaData)
          proximaData.setDate(proximaData.getDate() + Number(prog.intervaloDias))
          const diffMs = proximaData.getTime() - hoje.getTime()
          restamDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
        }

        // Determinação do status derivado em tempo de execução
        let statusCalculado = 'PENDENTE'

        const kmVencido = restamKm !== null && restamKm <= 0
        const diasVencidos = restamDias !== null && restamDias <= 0

        const kmProximo = restamKm !== null && restamKm > 0 && restamKm <= 500
        const diasProximos = restamDias !== null && restamDias > 0 && restamDias <= 7

        if (kmVencido || diasVencidos) {
          statusCalculado = 'VENCIDA'
        } else if (kmProximo || diasProximos) {
          statusCalculado = 'PROXIMA'
        }

        // Atualiza status no banco caso tenha mudado
        if (prog.status !== statusCalculado) {
          await prismaCliente.manutencaoProgramada.update({
            where: { id: prog.id },
            data: { status: statusCalculado },
          })

          // Gera alerta automático para manutenções vencidas ou próximas
          if (statusCalculado === 'VENCIDA') {
            await prismaCliente.alerta.create({
              data: {
                tipo: 'MANUTENCAO_VENCIDA',
                severidade: 'ALTA',
                mensagem: `Manutenção preventiva "${prog.nome}" do veículo ${prog.veiculo.placa} está VENCIDA!`,
                entidade: 'ManutencaoProgramada',
                registroId: prog.id,
                status: 'PENDENTE',
              },
            })
          } else if (statusCalculado === 'PROXIMA') {
            await prismaCliente.alerta.create({
              data: {
                tipo: 'MANUTENCAO_PROXIMA',
                severidade: 'MEDIA',
                mensagem: `Manutenção preventiva "${prog.nome}" do veículo ${prog.veiculo.placa} está PRÓXIMA do vencimento (Restam: ${restamKm !== null ? restamKm + ' km' : ''} ${restamDias !== null ? restamDias + ' dias' : ''})`,
                entidade: 'ManutencaoProgramada',
                registroId: prog.id,
                status: 'PENDENTE',
              },
            })
          }
        }

        return {
          ...prog,
          kmReferencia,
          proximaKm,
          restamKm,
          proximaData,
          restamDias,
          status: statusCalculado,
        }
      })
    )

    if (status) {
      const statusFiltro = String(status).toUpperCase()
      return resultado.filter((item) => item.status === statusFiltro)
    }

    return resultado
  }
}

export { ListarManutencaoProgramadaServico }
