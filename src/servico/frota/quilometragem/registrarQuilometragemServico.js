import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class RegistrarQuilometragemServico {
  async executar({
    veiculoId,
    motoristaId,
    data,
    rota,
    kmFinal,
    kmPrevisto,
    observacao,
    usuarioId,
  }) {
    const idVeiculo = Number(veiculoId)
    const idMotorista = Number(motoristaId)
    const kmFinalNum = Number(kmFinal)
    const kmPrevistoNum = kmPrevisto !== undefined && kmPrevisto !== null && kmPrevisto !== '' ? Number(kmPrevisto) : null

    if (isNaN(idVeiculo) || isNaN(idMotorista) || !rota || isNaN(kmFinalNum)) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      // 1. Busca veículo e valida existência
      const veiculo = await prisma.veiculo.findUnique({
        where: { id: idVeiculo },
      })

      if (!veiculo) {
        throw new AppError(
          ERRO_MSG_FROTA.VEICULO_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'VEICULO_NOT_FOUND'
        )
      }

      // 2. Busca motorista e valida existência
      const motorista = await prisma.motorista.findUnique({
        where: { id: idMotorista },
      })

      if (!motorista) {
        throw new AppError(
          ERRO_MSG_FROTA.MOTORISTA_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'MOTORISTA_NOT_FOUND'
        )
      }

      // 3. Determina kmInicial automaticamente a partir da última rota do veículo ou kmAtual
      const ultimaRota = await prisma.quilometragem.findFirst({
        where: { veiculoId: idVeiculo },
        orderBy: { data: 'desc' },
      })

      let kmInicialNum = ultimaRota ? Number(ultimaRota.kmFinal) : Number(veiculo.kmAtual || 0)

      // 4. Valida se kmFinal >= kmInicial
      if (kmFinalNum < kmInicialNum) {
        throw new AppError(
          `${ERRO_MSG_FROTA.KM_FINAL_MENOR} (Inicial: ${kmInicialNum} km, Informado: ${kmFinalNum} km)`,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'KM_FINAL_MENOR'
        )
      }

      // 5. Registra o trajeto
      const novaQuilometragem = await prisma.quilometragem.create({
        data: {
          veiculoId: idVeiculo,
          motoristaId: idMotorista,
          data: data ? new Date(data) : new Date(),
          rota: String(rota).trim(),
          kmInicial: kmInicialNum,
          kmFinal: kmFinalNum,
          kmPrevisto: kmPrevistoNum,
          observacao: observacao ? String(observacao).trim() : null,
        },
        include: {
          veiculo: { select: { id: true, placa: true, modelo: true } },
          motorista: { select: { id: true, nome: true } },
        },
      })

      // 6. Atualiza kmAtual do veículo
      await prisma.veiculo.update({
        where: { id: idVeiculo },
        data: { kmAtual: kmFinalNum },
      })

      // 7. Grava Auditoria
      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'CREATE',
          entidade: 'Quilometragem',
          registroId: novaQuilometragem.id,
          valorNovo: novaQuilometragem,
        })
      }

      // 8. Retorna com cálculos dinâmicos
      const kmRealizado = Number((kmFinalNum - kmInicialNum).toFixed(2))
      const kmForaRota = kmPrevistoNum !== null ? Number((kmRealizado - kmPrevistoNum).toFixed(2)) : 0
      const desvioPercentual = kmPrevistoNum && kmPrevistoNum > 0 ? Number(((kmForaRota / kmPrevistoNum) * 100).toFixed(2)) : 0

      return {
        ...novaQuilometragem,
        kmRealizado,
        kmForaRota,
        desvioPercentual,
      }
    })
  }
}

export { RegistrarQuilometragemServico }
