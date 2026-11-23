import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../utilidades/auditoria/gravarAuditoria.js'

class EquipamentoComodatoServico {
  async cadastrar({ nome, valorReferencia, usuarioId }) {
    if (!nome) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const valorRefNum = valorReferencia !== undefined && valorReferencia !== null && valorReferencia !== '' ? Number(valorReferencia) : null

    const novoEquipamento = await prismaCliente.equipamentoComodato.create({
      data: {
        nome: String(nome).trim(),
        valorReferencia: valorRefNum,
        ativo: true,
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'CREATE',
        entidade: 'EquipamentoComodato',
        registroId: novoEquipamento.id,
        valorNovo: novoEquipamento,
      })
    }

    return novoEquipamento
  }

  async listar({ ativo } = {}) {
    const where = {}
    if (ativo !== undefined && ativo !== null) {
      where.ativo = String(ativo) === 'true'
    } else {
      where.ativo = true
    }

    return await prismaCliente.equipamentoComodato.findMany({
      where,
      orderBy: { nome: 'asc' },
    })
  }
}

export { EquipamentoComodatoServico }
