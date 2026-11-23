import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class VeiculoFrotaServico {
  async listar({ situacao, tipo, combustivel, status } = {}) {
    const where = {}

    if (situacao) where.situacao = String(situacao).toUpperCase()
    if (tipo) where.tipo = String(tipo).toUpperCase()
    if (combustivel) where.combustivel = String(combustivel).toUpperCase()
    if (status !== undefined && status !== null) {
      where.status = String(status) === 'true'
    }

    return await prismaCliente.veiculo.findMany({
      where,
      include: {
        motoristaResponsavel: {
          select: { id: true, nome: true, telefone: true, cargo: true },
        },
        _count: {
          select: {
            quilometragens: true,
            abastecimentos: true,
            manutencoes: true,
          },
        },
      },
      orderBy: { modelo: 'asc' },
    })
  }

  async cadastrar({
    placa,
    marca,
    modelo,
    tipo = 'CAMINHAO',
    ano,
    combustivel = 'DIESEL',
    kmAtual = 0,
    pesoMaximo = 0,
    situacao = 'ATIVO',
    motoristaResponsavelId,
    observacoes,
    usuarioId,
  }) {
    if (!placa || !marca || !modelo) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    const placaFormatada = String(placa).trim().toUpperCase()

    const veiculoExistente = await prismaCliente.veiculo.findUnique({
      where: { placa: placaFormatada },
    })

    if (veiculoExistente) {
      throw new AppError(
        'Veículo com esta placa já está cadastrado',
        HTTP_STATUS_CODES.CONFLICT,
        'PLACA_JA_EXISTE'
      )
    }

    const novoVeiculo = await prismaCliente.veiculo.create({
      data: {
        nome: String(modelo).trim(),
        marca: String(marca).trim(),
        modelo: String(modelo).trim(),
        placa: placaFormatada,
        tipo,
        ano: ano ? Number(ano) : null,
        combustivel,
        kmAtual: Number(kmAtual) || 0,
        pesoMaximo: Number(pesoMaximo) || 0,
        situacao,
        status: true,
        motoristaResponsavelId: motoristaResponsavelId ? Number(motoristaResponsavelId) : null,
        observacoes: observacoes ? String(observacoes).trim() : null,
      },
      include: {
        motoristaResponsavel: {
          select: { id: true, nome: true, telefone: true },
        },
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'CREATE',
        entidade: 'Veiculo',
        registroId: novoVeiculo.id,
        valorNovo: novoVeiculo,
      })
    }

    return novoVeiculo
  }

  async atualizar({
    id,
    marca,
    modelo,
    tipo,
    ano,
    combustivel,
    kmAtual,
    pesoMaximo,
    situacao,
    status,
    motoristaResponsavelId,
    observacoes,
    usuarioId,
  }) {
    const idVeiculo = Number(id)

    if (isNaN(idVeiculo)) {
      throw new AppError(
        ERRO_MSG_FROTA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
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

    const dados = {}
    if (marca !== undefined) dados.marca = String(marca).trim()
    if (modelo !== undefined) {
      dados.modelo = String(modelo).trim()
      dados.nome = String(modelo).trim()
    }
    if (tipo !== undefined) dados.tipo = tipo
    if (ano !== undefined) dados.ano = ano ? Number(ano) : null
    if (combustivel !== undefined) dados.combustivel = combustivel
    if (kmAtual !== undefined) dados.kmAtual = Number(kmAtual)
    if (pesoMaximo !== undefined) dados.pesoMaximo = Number(pesoMaximo)
    if (situacao !== undefined) dados.situacao = situacao
    if (status !== undefined) dados.status = Boolean(status)
    if (motoristaResponsavelId !== undefined) {
      dados.motoristaResponsavelId = motoristaResponsavelId ? Number(motoristaResponsavelId) : null
    }
    if (observacoes !== undefined) dados.observacoes = observacoes ? String(observacoes).trim() : null

    const veiculoAtualizado = await prismaCliente.veiculo.update({
      where: { id: idVeiculo },
      data: dados,
      include: {
        motoristaResponsavel: {
          select: { id: true, nome: true, telefone: true },
        },
      },
    })

    if (usuarioId) {
      await gravarAuditoria({
        usuarioId,
        acao: 'UPDATE',
        entidade: 'Veiculo',
        registroId: idVeiculo,
        valorAnterior: veiculo,
        valorNovo: veiculoAtualizado,
      })
    }

    return veiculoAtualizado
  }
}

export { VeiculoFrotaServico }
