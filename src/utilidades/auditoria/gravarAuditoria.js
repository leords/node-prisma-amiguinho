import prismaCliente from '../../prisma/index.js'

/**
 * Registra um snapshot de auditoria no sistema
 * @param {Object} params
 * @param {Object} [params.prisma] Instância do Prisma (para suportar transações)
 * @param {number} params.usuarioId ID do usuário que realizou a ação
 * @param {string} params.acao CREATE, UPDATE, DELETE, FECHAR, REALIZAR
 * @param {string} params.entidade Nome do modelo afetado (ex: "Veiculo", "Comodato")
 * @param {number} params.registroId ID do registro afetado
 * @param {Object|null} [params.valorAnterior] Snapshot do estado anterior
 * @param {Object|null} [params.valorNovo] Snapshot do estado novo
 */
export async function gravarAuditoria({
  prisma,
  usuarioId,
  acao,
  entidade,
  registroId,
  valorAnterior = null,
  valorNovo = null,
}) {
  const cliente = prisma || prismaCliente
  const idUsuario = Number(usuarioId)

  if (!idUsuario || isNaN(idUsuario)) {
    return null
  }

  return await cliente.auditoria.create({
    data: {
      usuarioId: idUsuario,
      acao: String(acao).trim().toUpperCase(),
      entidade: String(entidade).trim(),
      registroId: Number(registroId),
      valorAnterior: valorAnterior ? JSON.parse(JSON.stringify(valorAnterior)) : null,
      valorNovo: valorNovo ? JSON.parse(JSON.stringify(valorNovo)) : null,
    },
  })
}
