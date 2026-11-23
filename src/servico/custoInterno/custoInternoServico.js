import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../utilidades/auditoria/gravarAuditoria.js'

class CustoInternoServico {
  async registrar({
    data,
    categoria,
    valor,
    descricao,
    usuarioId,
    observacao,
  }) {
    const valorNum = Number(valor)
    const idUsuario = Number(usuarioId)

    if (!categoria || !descricao || isNaN(valorNum) || isNaN(idUsuario) || valorNum <= 0) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const novoCusto = await prismaCliente.custoInterno.create({
      data: {
        data: data ? new Date(data) : new Date(),
        categoria,
        valor: valorNum,
        descricao: String(descricao).trim(),
        usuarioId: idUsuario,
        observacao: observacao ? String(observacao).trim() : null,
      },
      include: {
        usuario: { select: { id: true, nome: true, usuario: true } },
      },
    })

    await gravarAuditoria({
      usuarioId: idUsuario,
      acao: 'CREATE',
      entidade: 'CustoInterno',
      registroId: novoCusto.id,
      valorNovo: novoCusto,
    })

    return novoCusto
  }

  async listar({ categoria, usuarioId, dataInicio, dataFim } = {}) {
    const where = {}

    if (categoria) where.categoria = categoria
    if (usuarioId) {
      const idUsuario = Number(usuarioId)
      if (!isNaN(idUsuario)) where.usuarioId = idUsuario
    }

    if (dataInicio || dataFim) {
      where.data = {}
      if (dataInicio) {
        const strInicio =
          typeof dataInicio === 'string' && dataInicio.trim().length === 10
            ? `${dataInicio.trim()}T00:00:00-03:00`
            : dataInicio
        where.data.gte = new Date(strInicio)
      }
      if (dataFim) {
        const strFim =
          typeof dataFim === 'string' && dataFim.trim().length === 10
            ? `${dataFim.trim()}T23:59:59.999-03:00`
            : dataFim
        where.data.lte = new Date(strFim)
      }
    }

    const custos = await prismaCliente.custoInterno.findMany({
      where,
      include: {
        usuario: { select: { id: true, nome: true } },
      },
      orderBy: { data: 'desc' },
    })

    const total = custos.reduce((acc, curr) => acc + Number(curr.valor), 0)

    return {
      custos,
      totalGeral: Number(total.toFixed(2)),
      quantidade: custos.length,
    }
  }
}

export { CustoInternoServico }
