import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class RegistrarManutencaoServico {
  async executar({
    veiculoId,
    motoristaId,
    empresaId,
    data,
    km,
    descricao,
    motivo,
    valor,
    observacao,
    usuarioId,
  }) {
    const idVeiculo = Number(veiculoId)
    const valorNum = Number(valor)
    const kmNum = Number(km)
    const idEmpresa = empresaId ? Number(empresaId) : null
    const idMotorista = motoristaId ? Number(motoristaId) : null

    if (isNaN(idVeiculo) || !descricao || isNaN(valorNum) || isNaN(kmNum)) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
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

      const novaManutencao = await prisma.manutencao.create({
        data: {
          veiculoId: idVeiculo,
          motoristaId: idMotorista,
          empresaId: idEmpresa,
          data: data ? new Date(data) : new Date(),
          km: kmNum,
          descricao: String(descricao).trim(),
          motivo: motivo ? String(motivo).trim() : 'Manutenção Corretiva',
          valor: valorNum,
          observacao: observacao ? String(observacao).trim() : null,
        },
        include: {
          veiculo: { select: { id: true, placa: true, modelo: true } },
          empresa: { select: { id: true, nome: true } },
          motorista: { select: { id: true, nome: true } },
        },
      })

      // Atualiza kmAtual do veículo se for maior
      if (kmNum > Number(veiculo.kmAtual || 0)) {
        await prisma.veiculo.update({
          where: { id: idVeiculo },
          data: { kmAtual: kmNum },
        })
      }

      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'CREATE',
          entidade: 'Manutencao',
          registroId: novaManutencao.id,
          valorNovo: novaManutencao,
        })
      }

      return novaManutencao
    })
  }
}

export { RegistrarManutencaoServico }
