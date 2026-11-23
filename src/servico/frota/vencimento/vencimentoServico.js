import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class VencimentoServico {
  async criar({
    nome,
    tipo,
    dataVencimento,
    descricao,
    responsavel,
    veiculoId,
    usuarioId,
  }) {
    if (!nome || !tipo || !dataVencimento) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const idVeiculo = veiculoId ? Number(veiculoId) : null

    if (idVeiculo) {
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
    }

    const novoVencimento = await prismaCliente.vencimento.create({
      data: {
        nome: String(nome).trim(),
        tipo,
        dataVencimento: new Date(dataVencimento),
        descricao: descricao ? String(descricao).trim() : null,
        responsavel: responsavel ? String(responsavel).trim() : null,
        veiculoId: idVeiculo,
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
        entidade: 'Vencimento',
        registroId: novoVencimento.id,
        valorNovo: novoVencimento,
      })
    }

    return novoVencimento
  }

  async listar({ tipo, veiculoId, ativo, diasAlerta = 30 } = {}) {
    const where = {}

    if (tipo) where.tipo = tipo
    if (veiculoId) {
      const idVeiculo = Number(veiculoId)
      if (!isNaN(idVeiculo)) where.veiculoId = idVeiculo
    }

    if (ativo !== undefined && ativo !== null) {
      where.ativo = String(ativo) === 'true'
    } else {
      where.ativo = true
    }

    const vencimentos = await prismaCliente.vencimento.findMany({
      where,
      include: {
        veiculo: {
          select: {
            id: true,
            placa: true,
            modelo: true,
          },
        },
      },
      orderBy: { dataVencimento: 'asc' },
    })

    const hoje = new Date()

    return await Promise.all(
      vencimentos.map(async (venc) => {
        const diffMs = new Date(venc.dataVencimento).getTime() - hoje.getTime()
        const restamDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

        let status = 'EM_DIA'
        if (restamDias <= 0) {
          status = 'VENCIDO'
          // Verifica se já existe alerta pendente
          const alertaExistente = await prismaCliente.alerta.findFirst({
            where: {
              entidade: 'Vencimento',
              registroId: venc.id,
              status: 'PENDENTE',
            },
          })
          if (!alertaExistente) {
            await prismaCliente.alerta.create({
              data: {
                tipo: 'VENCIMENTO_VENCIDO',
                severidade: 'ALTA',
                mensagem: `Documento/Item "${venc.nome}" (${venc.tipo}) está VENCIDO!`,
                entidade: 'Vencimento',
                registroId: venc.id,
                status: 'PENDENTE',
              },
            })
          }
        } else if (restamDias <= 7) {
          status = 'PROXIMO'
          const alertaExistente = await prismaCliente.alerta.findFirst({
            where: {
              entidade: 'Vencimento',
              registroId: venc.id,
              status: 'PENDENTE',
            },
          })
          if (!alertaExistente) {
            await prismaCliente.alerta.create({
              data: {
                tipo: 'VENCIMENTO_PROXIMO',
                severidade: 'MEDIA',
                mensagem: `Documento/Item "${venc.nome}" (${venc.tipo}) vence em ${restamDias} dias!`,
                entidade: 'Vencimento',
                registroId: venc.id,
                status: 'PENDENTE',
              },
            })
          }
        }

        return {
          ...venc,
          restamDias,
          status,
        }
      })
    )
  }
}

export { VencimentoServico }
