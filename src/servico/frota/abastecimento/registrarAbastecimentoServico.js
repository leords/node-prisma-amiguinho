import prismaCliente from '../../../prisma/index.js'
import { AppError } from '../../../error/appError.js'
import {
  ERRO_MSG_FROTA,
  HTTP_STATUS_CODES,
} from '../../../config/httpStatusCodes.js'
import { gravarAuditoria } from '../../../utilidades/auditoria/gravarAuditoria.js'

class RegistrarAbastecimentoServico {
  async executar({
    veiculoId,
    motoristaId,
    data,
    combustivel,
    litros,
    valorTotal,
    km,
    posto,
    observacao,
    usuarioId,
  }) {
    const idVeiculo = Number(veiculoId)
    const idMotorista = motoristaId ? Number(motoristaId) : null
    const litrosNum = Number(litros)
    const valorTotalNum = Number(valorTotal)
    const kmNum = km !== undefined && km !== null && km !== '' ? Number(km) : null

    if (isNaN(idVeiculo) || !combustivel || isNaN(litrosNum) || isNaN(valorTotalNum) || litrosNum <= 0) {
      throw new AppError(
        ERRO_MSG_FROTA.CAMPO_OBRIGATORIO,
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPO_OBRIGATORIO'
      )
    }

    // Calcula preço do litro com precisão de 3 casas decimais
    const precoLitroNum = Number((valorTotalNum / litrosNum).toFixed(3))

    return await prismaCliente.$transaction(async (prisma) => {
      // 1. Valida existência do veículo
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

      // 2. Valida motorista se informado
      if (idMotorista) {
        const motorista = await prisma.motorista.findUnique({
          where: { id: idMotorista },
        })

        if (!motorista) {
          throw new AppError(
            ERRO_MSG_FROTA.MOTORISTA_NAO_ENCONTRADO,
            HTTP_STATUS_CODES.NOT_FOUND,
            'MOTORISTA_NOT_FOUND'
          )
        }
      }

      // 3. Busca os últimos 5 abastecimentos com o mesmo combustível para cálculo da média
      const ultimosAbastecimentos = await prisma.abastecimento.findMany({
        where: { combustivel },
        orderBy: { data: 'desc' },
        take: 5,
        select: { precoLitro: true },
      })

      let alertaGerado = null

      if (ultimosAbastecimentos.length > 0) {
        const soma = ultimosAbastecimentos.reduce((acc, curr) => acc + Number(curr.precoLitro), 0)
        const mediaPrecoLitro = soma / ultimosAbastecimentos.length
        const variacaoPercentual = ((precoLitroNum - mediaPrecoLitro) / mediaPrecoLitro) * 100

        // Se houver aumento de 5% ou mais em relação à média recente
        if (variacaoPercentual >= 5) {
          alertaGerado = {
            tipo: 'AUMENTO_COMBUSTIVEL',
            severidade: 'MEDIA',
            mensagem: `Aumento de ${variacaoPercentual.toFixed(1)}% detectado no preço do combustível ${combustivel}: R$ ${precoLitroNum.toFixed(3)}/L (Média recente: R$ ${mediaPrecoLitro.toFixed(3)}/L)`,
          }
        }
      }

      // 4. Cria o registro de abastecimento
      const novoAbastecimento = await prisma.abastecimento.create({
        data: {
          veiculoId: idVeiculo,
          motoristaId: idMotorista,
          data: data ? new Date(data) : new Date(),
          combustivel,
          litros: litrosNum,
          valorTotal: valorTotalNum,
          precoLitro: precoLitroNum,
          km: kmNum,
          posto: posto ? String(posto).trim() : null,
          observacao: observacao ? String(observacao).trim() : null,
        },
        include: {
          veiculo: { select: { id: true, placa: true, modelo: true } },
          motorista: { select: { id: true, nome: true } },
        },
      })

      // 5. Se informado KM maior que o atual do veículo, atualiza kmAtual
      if (kmNum !== null && kmNum > Number(veiculo.kmAtual || 0)) {
        await prisma.veiculo.update({
          where: { id: idVeiculo },
          data: { kmAtual: kmNum },
        })
      }

      // 6. Se disparou regra de aumento de combustível, persiste o alerta
      if (alertaGerado) {
        await prisma.alerta.create({
          data: {
            tipo: alertaGerado.tipo,
            severidade: alertaGerado.severidade,
            mensagem: alertaGerado.mensagem,
            entidade: 'Abastecimento',
            registroId: novoAbastecimento.id,
            status: 'PENDENTE',
          },
        })
      }

      // 7. Grava Auditoria
      if (usuarioId) {
        await gravarAuditoria({
          prisma,
          usuarioId,
          acao: 'CREATE',
          entidade: 'Abastecimento',
          registroId: novoAbastecimento.id,
          valorNovo: novoAbastecimento,
        })
      }

      return {
        ...novoAbastecimento,
        alertaGerado: alertaGerado ? alertaGerado.mensagem : null,
      }
    })
  }
}

export { RegistrarAbastecimentoServico }
