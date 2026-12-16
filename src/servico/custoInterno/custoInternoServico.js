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

  async listar({ categoria, usuarioId, dataInicio, dataFim, status } = {}) {
    const where = {}

    if (status !== undefined && status !== null && String(status).trim() !== '') {
      const statusFormatado = String(status).trim().toUpperCase()
      if (statusFormatado !== 'TODOS') {
        if (!['ATIVO', 'CANCELADO'].includes(statusFormatado)) {
          throw new AppError(
            ERRO_MSG_FROTA.STATUS_CUSTO_INVALIDO,
            HTTP_STATUS_CODES.BAD_REQUEST,
            'STATUS_CUSTO_INVALIDO'
          )
        }
        where.status = statusFormatado
      }
    } else {
      where.status = 'ATIVO'
    }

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

    const ehFiltroCancelado = where.status === 'CANCELADO'
    const total = custos.reduce((acc, curr) => {
      if (!ehFiltroCancelado && curr.status !== 'ATIVO') return acc
      return acc + Number(curr.valor)
    }, 0)

    return {
      custos,
      totalGeral: Number(total.toFixed(2)),
      quantidade: custos.length,
    }
  }

  async cancelar({ id, motivo, usuarioId }) {
    const idCusto = Number(id)

    if (!id || isNaN(idCusto)) {
      throw new AppError(
        ERRO_MSG_FROTA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'TIPO_ID'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      // Lock pessimista para evitar cancelamento concorrente duplicado
      const [custoLock] = await prisma.$queryRaw`
        SELECT id, status FROM custos_internos
        WHERE id = ${idCusto}
        FOR UPDATE
      `

      if (!custoLock) {
        throw new AppError(
          ERRO_MSG_FROTA.CUSTO_INTERNO_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'CUSTO_INTERNO_NOT_FOUND'
        )
      }

      if (custoLock.status === 'CANCELADO') {
        throw new AppError(
          ERRO_MSG_FROTA.CUSTO_INTERNO_JA_CANCELADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'CUSTO_INTERNO_JA_CANCELADO'
        )
      }

      const custoAnterior = await prisma.custoInterno.findUnique({
        where: { id: idCusto },
        include: {
          usuario: { select: { id: true, nome: true, usuario: true } },
        },
      })

      const custoCancelado = await prisma.custoInterno.update({
        where: { id: idCusto },
        data: {
          status: 'CANCELADO',
          canceladoEm: new Date(),
          motivoCancelamento: motivo ? String(motivo).trim() : null,
        },
        include: {
          usuario: { select: { id: true, nome: true, usuario: true } },
        },
      })

      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'CANCELAR',
          entidade: 'CustoInterno',
          registroId: idCusto,
          valorAnterior: custoAnterior,
          valorNovo: custoCancelado,
        })
      }

      return custoCancelado
    })
  }
}

export { CustoInternoServico }
