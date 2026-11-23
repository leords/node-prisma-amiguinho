import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class RealizarManutencaoProgramadaServico {
  async executar({
    manutencaoProgramadaId,
    data,
    km,
    valor,
    empresaId,
    motoristaId,
    descricao,
    motivo,
    observacao,
    usuarioId,
  }) {
    const idProgramada = Number(manutencaoProgramadaId)
    const valorNum = Number(valor)
    const kmNum = Number(km)
    const idEmpresa = empresaId ? Number(empresaId) : null
    const idMotorista = motoristaId ? Number(motoristaId) : null

    if (isNaN(idProgramada) || isNaN(valorNum) || isNaN(kmNum)) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      // 1. Busca a programação preventiva
      const programada = await prisma.manutencaoProgramada.findUnique({
        where: { id: idProgramada },
        include: { veiculo: true },
      })

      if (!programada) {
        throw new AppError(
          ERRO_MSG_FROTA.MANUTENCAO_PROGRAMADA_NAO_ENCONTRADA,
          HTTP_STATUS_CODES.NOT_FOUND,
          'MANUTENCAO_PROGRAMADA_NOT_FOUND'
        )
      }

      const dataRealizacao = data ? new Date(data) : new Date()

      // 2. Gera o registro de Manutenção
      const novaManutencao = await prisma.manutencao.create({
        data: {
          veiculoId: programada.veiculoId,
          motoristaId: idMotorista,
          empresaId: idEmpresa,
          manutencaoProgramadaId: programada.id,
          data: dataRealizacao,
          km: kmNum,
          descricao: descricao ? String(descricao).trim() : `Execução preventiva: ${programada.nome}`,
          motivo: motivo ? String(motivo).trim() : 'Manutenção Programada Periódica',
          valor: valorNum,
          observacao: observacao ? String(observacao).trim() : null,
        },
        include: {
          veiculo: { select: { id: true, placa: true, modelo: true } },
          empresa: { select: { id: true, nome: true } },
        },
      })

      // 3. Atualiza ultimaKm, ultimaData e status na programação
      const programadaAtualizada = await prisma.manutencaoProgramada.update({
        where: { id: idProgramada },
        data: {
          ultimaKm: kmNum,
          ultimaData: dataRealizacao,
          status: 'REALIZADA',
        },
      })

      // 4. Se o KM informado for maior que kmAtual do veículo, atualiza
      if (kmNum > Number(programada.veiculo.kmAtual || 0)) {
        await prisma.veiculo.update({
          where: { id: programada.veiculoId },
          data: { kmAtual: kmNum },
        })
      }

      // 5. Marca alertas pendentes associados como RESOLVIDO
      await prisma.alerta.updateMany({
        where: {
          entidade: 'ManutencaoProgramada',
          registroId: idProgramada,
          status: 'PENDENTE',
        },
        data: {
          status: 'RESOLVIDO',
          resolvidoEm: new Date(),
        },
      })

      // 6. Grava Auditoria
      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'REALIZAR',
          entidade: 'ManutencaoProgramada',
          registroId: idProgramada,
          valorAnterior: programada,
          valorNovo: {
            manutencao: novaManutencao,
            programada: programadaAtualizada,
          },
        })
      }

      return novaManutencao
    })
  }
}

export { RealizarManutencaoProgramadaServico }
