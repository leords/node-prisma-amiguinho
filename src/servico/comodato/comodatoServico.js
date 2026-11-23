import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../utilidades/auditoria/gravarAuditoria.js'

class ComodatoServico {
  async criar({ clienteId, responsavel, itens, observacao, usuarioId }) {
    const idCliente = Number(clienteId)

    if (isNaN(idCliente)) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      // 1. Valida se cliente externo existe
      const cliente = await prisma.clienteExterno.findUnique({
        where: { id: idCliente },
      })

      if (!cliente) {
        throw new AppError(
          ERRO_MSG_FROTA.CLIENTE_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'CLIENTE_NOT_FOUND'
        )
      }

      // 2. Cria o contrato de comodato
      const novoComodato = await prisma.comodato.create({
        data: {
          clienteId: idCliente,
          responsavel: responsavel ? String(responsavel).trim() : null,
          status: 'ABERTO',
        },
      })

      // 3. Se fornecido array de itens iniciais, cria movimentos de ENTRADA
      if (Array.isArray(itens) && itens.length > 0) {
        for (const item of itens) {
          const idEquipamento = Number(item.equipamentoId)
          const qtd = Number(item.quantidade)

          if (!isNaN(idEquipamento) && !isNaN(qtd) && qtd > 0) {
            await prisma.comodatoMovimento.create({
              data: {
                comodatoId: novoComodato.id,
                equipamentoId: idEquipamento,
                tipo: 'ENTRADA',
                quantidade: qtd,
                data: new Date(),
                observacao: observacao ? String(observacao).trim() : 'Entrega inicial de comodato',
              },
            })
          }
        }
      }

      // 4. Grava auditoria
      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'CREATE',
          entidade: 'Comodato',
          registroId: novoComodato.id,
          valorNovo: novoComodato,
        })
      }

      return await this.#obterComodatoComSaldos(novoComodato.id, prisma)
    })
  }

  async adicionarMovimento({ comodatoId, equipamentoId, tipo, quantidade, data, observacao, usuarioId }) {
    const idComodato = Number(comodatoId)
    const idEquipamento = Number(equipamentoId)
    const qtd = Number(quantidade)
    const tipoFormatado = String(tipo).trim().toUpperCase()

    if (isNaN(idComodato) || isNaN(idEquipamento) || isNaN(qtd) || qtd <= 0 || !['ENTRADA', 'DEVOLUCAO'].includes(tipoFormatado)) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      const comodato = await prisma.comodato.findUnique({
        where: { id: idComodato },
      })

      if (!comodato) {
        throw new AppError(
          ERRO_MSG_FROTA.COMODATO_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'COMODATO_NOT_FOUND'
        )
      }

      if (comodato.status === 'FECHADO') {
        throw new AppError(
          ERRO_MSG_FROTA.COMODATO_JA_FECHADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'COMODATO_FECHADO'
        )
      }

      // Se for devolução, valida saldo disponível
      if (tipoFormatado === 'DEVOLUCAO') {
        const movimentosAnteriores = await prisma.comodatoMovimento.findMany({
          where: { comodatoId: idComodato, equipamentoId: idEquipamento },
        })

        const saldoAtual = movimentosAnteriores.reduce((acc, mov) => {
          return mov.tipo === 'ENTRADA' ? acc + mov.quantidade : acc - mov.quantidade
        }, 0)

        if (qtd > saldoAtual) {
          throw new AppError(
            `${ERRO_MSG_FROTA.SALDO_INSUFICIENTE_DEVOLUCAO} (Saldo atual: ${saldoAtual}, Tentativa: ${qtd})`,
            HTTP_STATUS_CODES.BAD_REQUEST,
            'SALDO_INSUFICIENTE'
          )
        }
      }

      const movimento = await prisma.comodatoMovimento.create({
        data: {
          comodatoId: idComodato,
          equipamentoId: idEquipamento,
          tipo: tipoFormatado,
          quantidade: qtd,
          data: data ? new Date(data) : new Date(),
          observacao: observacao ? String(observacao).trim() : null,
        },
        include: {
          equipamento: true,
        },
      })

      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'UPDATE',
          entidade: 'ComodatoMovimento',
          registroId: movimento.id,
          valorNovo: movimento,
        })
      }

      return await this.#obterComodatoComSaldos(idComodato, prisma)
    })
  }

  async fechar({ comodatoId, usuarioId }) {
    const idComodato = Number(comodatoId)

    if (isNaN(idComodato)) {
      throw new AppError(
        ERRO_MSG_FROTA.TIPO_ID,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'ID_INVALIDO'
      )
    }

    return await prismaCliente.$transaction(async (prisma) => {
      const comodato = await prisma.comodato.findUnique({
        where: { id: idComodato },
      })

      if (!comodato) {
        throw new AppError(
          ERRO_MSG_FROTA.COMODATO_NAO_ENCONTRADO,
          HTTP_STATUS_CODES.NOT_FOUND,
          'COMODATO_NOT_FOUND'
        )
      }

      if (comodato.status === 'FECHADO') {
        throw new AppError(
          ERRO_MSG_FROTA.COMODATO_JA_FECHADO,
          HTTP_STATUS_CODES.BAD_REQUEST,
          'COMODATO_JA_FECHADO'
        )
      }

      const comodatoFechado = await prisma.comodato.update({
        where: { id: idComodato },
        data: {
          status: 'FECHADO',
          fechadoEm: new Date(),
        },
      })

      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'FECHAR',
          entidade: 'Comodato',
          registroId: idComodato,
          valorAnterior: comodato,
          valorNovo: comodatoFechado,
        })
      }

      return await this.#obterComodatoComSaldos(idComodato, prisma)
    })
  }

  async listar({ clienteId, status } = {}) {
    const where = {}

    if (clienteId) {
      const idCliente = Number(clienteId)
      if (!isNaN(idCliente)) where.clienteId = idCliente
    }

    if (status) {
      where.status = String(status).toUpperCase()
    }

    const comodatos = await prismaCliente.comodato.findMany({
      where,
      include: {
        cliente: true,
        movimentos: {
          include: {
            equipamento: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return comodatos.map((comodato) => this.#calcularSaldos(comodato))
  }

  async gerarTermo({ comodatoId }) {
    const idComodato = Number(comodatoId)
    const comodato = await this.#obterComodatoComSaldos(idComodato)

    if (!comodato) {
      throw new AppError(
        ERRO_MSG_FROTA.COMODATO_NAO_ENCONTRADO,
        HTTP_STATUS_CODES.NOT_FOUND,
        'COMODATO_NOT_FOUND'
      )
    }

    return {
      termoNumero: `COM-${String(comodato.id).padStart(6, '0')}`,
      dataEmissao: new Date().toISOString(),
      comodante: {
        empresa: 'Amigão Distribuidora de Bebidas Ltda',
        cnpj: '00.000.000/0001-00',
        endereco: 'Canoinhas - SC',
      },
      comodatario: {
        id: comodato.cliente.id,
        nome: comodato.cliente.nome,
        cnpj: comodato.cliente.cnpj,
        endereco: comodato.cliente.endereco,
        cidade: comodato.cliente.cidade,
        telefone: comodato.cliente.telefone,
        responsavel: comodato.responsavel,
      },
      itensComodato: comodato.equipamentosSaldo.filter((item) => item.saldo > 0),
      clausulasLegais: [
        'O presente termo de comodato rege-se pelos artigos 579 a 585 do Código Civil Brasileiro.',
        'O COMODATÁRIO recebe neste ato os bens em perfeito estado de funcionamento e conservação.',
        'Os bens destinam-se exclusivamente ao armazenamento e comercialização dos produtos fornecidos pela COMODANTE.',
        'Em caso de perda, roubo, dano ou encerramento das atividades comerciais, o COMODATÁRIO obriga-se a indenizar o valor de referência estipulado.',
      ],
      valorTotalReferencia: comodato.valorTotalReferencia,
    }
  }

  async #obterComodatoComSaldos(comodatoId, prisma = prismaCliente) {
    const comodato = await prisma.comodato.findUnique({
      where: { id: Number(comodatoId) },
      include: {
        cliente: true,
        movimentos: {
          include: {
            equipamento: true,
          },
          orderBy: { data: 'asc' },
        },
      },
    })

    if (!comodato) return null
    return this.#calcularSaldos(comodato)
  }

  #calcularSaldos(comodato) {
    const mapaEquipamentos = new Map()

    for (const mov of comodato.movimentos) {
      const eqId = mov.equipamentoId
      if (!mapaEquipamentos.has(eqId)) {
        mapaEquipamentos.set(eqId, {
          equipamentoId: eqId,
          nome: mov.equipamento.nome,
          valorReferencia: mov.equipamento.valorReferencia ? Number(mov.equipamento.valorReferencia) : 0,
          entradas: 0,
          devolucoes: 0,
          saldo: 0,
        })
      }

      const item = mapaEquipamentos.get(eqId)
      if (mov.tipo === 'ENTRADA') {
        item.entradas += mov.quantidade
      } else {
        item.devolucoes += mov.quantidade
      }
      item.saldo = item.entradas - item.devolucoes
    }

    const equipamentosSaldo = Array.from(mapaEquipamentos.values())
    const valorTotalReferencia = equipamentosSaldo.reduce((acc, eq) => acc + (eq.saldo * eq.valorReferencia), 0)

    return {
      ...comodato,
      equipamentosSaldo,
      valorTotalReferencia: Number(valorTotalReferencia.toFixed(2)),
    }
  }
}

export { ComodatoServico }
