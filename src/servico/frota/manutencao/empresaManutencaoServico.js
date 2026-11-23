import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class EmpresaManutencaoServico {
  async criar({ nome, telefone, responsavel, endereco, cnpj, observacoes, usuarioId }) {
    if (!nome) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const novaEmpresa = await prismaCliente.empresaManutencao.create({
      data: {
        nome: String(nome).trim(),
        telefone: telefone ? String(telefone).trim() : null,
        responsavel: responsavel ? String(responsavel).trim() : null,
        endereco: endereco ? String(endereco).trim() : null,
        cnpj: cnpj ? String(cnpj).trim() : null,
        observacoes: observacoes ? String(observacoes).trim() : null,
        status: true,
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'CREATE',
        entidade: 'EmpresaManutencao',
        registroId: novaEmpresa.id,
        valorNovo: novaEmpresa,
      })
    }

    return novaEmpresa
  }

  async listar({ status } = {}) {
    const where = {}
    if (status !== undefined && status !== null) {
      where.status = String(status) === 'true'
    }

    return await prismaCliente.empresaManutencao.findMany({
      where,
      orderBy: { nome: 'asc' },
    })
  }
}

export { EmpresaManutencaoServico }
