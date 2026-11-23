import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class MotoristaFrotaServico {
  async listar({ cargo, status } = {}) {
    const where = {}

    if (cargo) where.cargo = String(cargo).toUpperCase()
    if (status !== undefined && status !== null) {
      where.status = String(status) === 'true'
    }

    return await prismaCliente.motorista.findMany({
      where,
      include: {
        veiculosResponsavel: {
          select: { id: true, placa: true, modelo: true, situacao: true },
        },
        _count: {
          select: {
            quilometragens: true,
            abastecimentos: true,
            manutencoes: true,
          },
        },
      },
      orderBy: { nome: 'asc' },
    })
  }

  async cadastrar({ nome, cpf, telefone, cargo = 'MOTORISTA', observacoes, usuarioId }) {
    if (!nome || !cpf) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const cpfFormatado = String(cpf).replace(/\D/g, '')

    const motoristaExistente = await prismaCliente.motorista.findUnique({
      where: { cpf: cpfFormatado },
    })

    if (motoristaExistente) {
      throw new AppError(
        'Motorista com este CPF já está cadastrado',
        HTTP_STATUS_CODES.CONFLICT,
        'CPF_JA_EXISTE'
      )
    }

    const novoMotorista = await prismaCliente.motorista.create({
      data: {
        nome: String(nome).trim(),
        cpf: cpfFormatado,
        telefone: telefone ? String(telefone).trim() : null,
        cargo,
        observacoes: observacoes ? String(observacoes).trim() : null,
        status: true,
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'CREATE',
        entidade: 'Motorista',
        registroId: novoMotorista.id,
        valorNovo: novoMotorista,
      })
    }

    return novoMotorista
  }

  async atualizar({ id, nome, telefone, cargo, observacoes, status, usuarioId }) {
    const idMotorista = Number(id)

    if (isNaN(idMotorista)) {
      throw new AppError(
        ERRO_MSG_FROTA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    const motorista = await prismaCliente.motorista.findUnique({
      where: { id: idMotorista },
    })

    if (!motorista) {
      throw new AppError(
        ERRO_MSG_FROTA.MOTORISTA_NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'MOTORISTA_NOT_FOUND'
      )
    }

    const dados = {}
    if (nome !== undefined) dados.nome = String(nome).trim()
    if (telefone !== undefined) dados.telefone = telefone ? String(telefone).trim() : null
    if (cargo !== undefined) dados.cargo = cargo
    if (observacoes !== undefined) dados.observacoes = observacoes ? String(observacoes).trim() : null
    if (status !== undefined) dados.status = Boolean(status)

    const motoristaAtualizado = await prismaCliente.motorista.update({
      where: { id: idMotorista },
      data: dados,
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'UPDATE',
        entidade: 'Motorista',
        registroId: idMotorista,
        valorAnterior: motorista,
        valorNovo: motoristaAtualizado,
      })
    }

    return motoristaAtualizado
  }
}

export { MotoristaFrotaServico }
