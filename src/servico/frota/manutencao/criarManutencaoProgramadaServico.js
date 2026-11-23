import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class CriarManutencaoProgramadaServico {
  async executar({
    veiculoId,
    nome,
    intervaloKm,
    intervaloDias,
    ultimaKm,
    ultimaData,
    usuarioId,
  }) {
    const idVeiculo = Number(veiculoId)
    const intervaloKmNum = intervaloKm !== undefined && intervaloKm !== null && intervaloKm !== '' ? Number(intervaloKm) : null
    const intervaloDiasNum = intervaloDias !== undefined && intervaloDias !== null && intervaloDias !== '' ? Number(intervaloDias) : null
    const ultimaKmNum = ultimaKm !== undefined && ultimaKm !== null && ultimaKm !== '' ? Number(ultimaKm) : null

    if (isNaN(idVeiculo) || !nome) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    if (!intervaloKmNum && !intervaloDiasNum) {
      throw new AppError(
        'Informe ao menos um critério: intervalo de KM ou intervalo de dias',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'INTERVALO_INVALIDO'
      )
    }

    const veiculo = await prismaCliente.veiculo.findUnique({
      where: { id: idVeiculo },
    })

    if (!veiculo) {
      throw new AppError(
        ERRO_MSG_FROTA.VEICULO_NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'VEICULO_NOT_FOUND'
      )
    }

    const programada = await prismaCliente.manutencaoProgramada.create({
      data: {
        veiculoId: idVeiculo,
        nome: String(nome).trim(),
        intervaloKm: intervaloKmNum,
        intervaloDias: intervaloDiasNum,
        ultimaKm: ultimaKmNum !== null ? ultimaKmNum : veiculo.kmAtual,
        ultimaData: ultimaData ? new Date(ultimaData) : new Date(),
        status: 'PENDENTE',
        ativo: true,
      },
      include: {
        veiculo: { select: { id: true, placa: true, modelo: true } },
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'CREATE',
        entidade: 'ManutencaoProgramada',
        registroId: programada.id,
        valorNovo: programada,
      })
    }

    return programada
  }
}

export { CriarManutencaoProgramadaServico }
