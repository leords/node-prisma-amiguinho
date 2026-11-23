-- CreateEnum
CREATE TYPE "TipoVeiculo" AS ENUM ('CARRO', 'MOTO', 'CAMINHAO', 'OUTRO');

-- CreateEnum
CREATE TYPE "StatusVeiculo" AS ENUM ('ATIVO', 'MANUTENCAO', 'INATIVO', 'VENDIDO');

-- CreateEnum
CREATE TYPE "TipoCombustivel" AS ENUM ('GASOLINA', 'ETANOL', 'DIESEL', 'GNV', 'FLEX');

-- CreateEnum
CREATE TYPE "CargoFuncionario" AS ENUM ('MOTORISTA', 'VENDEDOR', 'OUTRO');

-- CreateEnum
CREATE TYPE "StatusManutencaoProgramada" AS ENUM ('PENDENTE', 'PROXIMA', 'VENCIDA', 'REALIZADA');

-- CreateEnum
CREATE TYPE "CategoriaCustoInterno" AS ENUM ('LIMPEZA', 'MANUTENCAO', 'BONIFICACAO', 'SORTEIO', 'AJUDA_DE_CUSTO', 'DOACAO', 'CAMPANHAS_DE_VENDA', 'ALIMENTACAO', 'MATERIAIS_DE_SERVICO', 'OUTROS');

-- CreateEnum
CREATE TYPE "TipoVencimento" AS ENUM ('PRODUTO', 'DOCUMENTO', 'CONTRATO', 'SEGURO', 'LICENCA', 'CERTIFICADO', 'DOCUMENTO_VEICULO');

-- CreateEnum
CREATE TYPE "StatusComodato" AS ENUM ('ABERTO', 'FECHADO');

-- CreateEnum
CREATE TYPE "TipoMovimentoComodato" AS ENUM ('ENTRADA', 'DEVOLUCAO');

-- CreateEnum
CREATE TYPE "TipoAlerta" AS ENUM ('MANUTENCAO_VENCIDA', 'MANUTENCAO_PROXIMA', 'VENCIMENTO_VENCIDO', 'VENCIMENTO_PROXIMO', 'VEICULO_SEM_KM', 'AUMENTO_COMBUSTIVEL', 'COMODATO_ANTIGO');

-- CreateEnum
CREATE TYPE "SeveridadeAlerta" AS ENUM ('BAIXA', 'MEDIA', 'ALTA');

-- CreateEnum
CREATE TYPE "StatusAlerta" AS ENUM ('PENDENTE', 'RESOLVIDO', 'IGNORADO');

-- AlterEnum
ALTER TYPE "NivelAcesso" ADD VALUE 'GERENTE';
ALTER TYPE "NivelAcesso" ADD VALUE 'VISUALIZADOR';

-- AlterTable
ALTER TABLE "motoristas" ADD COLUMN     "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "cargo" "CargoFuncionario" NOT NULL DEFAULT 'MOTORISTA',
ADD COLUMN     "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "observacoes" TEXT;

-- AlterTable
ALTER TABLE "veiculos" ADD COLUMN     "ano" INTEGER,
ADD COLUMN     "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "combustivel" "TipoCombustivel" DEFAULT 'DIESEL',
ADD COLUMN     "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "kmAtual" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "motoristaResponsavelId" INTEGER,
ADD COLUMN     "observacoes" TEXT,
ADD COLUMN     "situacao" "StatusVeiculo" NOT NULL DEFAULT 'ATIVO',
ADD COLUMN     "tipo" "TipoVeiculo" DEFAULT 'CAMINHAO';

-- CreateTable
CREATE TABLE "auditorias" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "acao" TEXT NOT NULL,
    "entidade" TEXT NOT NULL,
    "registroId" INTEGER NOT NULL,
    "valorAnterior" JSONB,
    "valorNovo" JSONB,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quilometragens" (
    "id" SERIAL NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "motoristaId" INTEGER NOT NULL,
    "veiculoId" INTEGER NOT NULL,
    "rota" TEXT NOT NULL,
    "kmInicial" DECIMAL(10,2) NOT NULL,
    "kmFinal" DECIMAL(10,2) NOT NULL,
    "kmPrevisto" DECIMAL(10,2),
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quilometragens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "abastecimentos" (
    "id" SERIAL NOT NULL,
    "veiculoId" INTEGER NOT NULL,
    "motoristaId" INTEGER,
    "data" TIMESTAMP(3) NOT NULL,
    "combustivel" "TipoCombustivel" NOT NULL,
    "litros" DECIMAL(10,3) NOT NULL,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "precoLitro" DECIMAL(10,3) NOT NULL,
    "km" DECIMAL(10,2),
    "posto" TEXT,
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "abastecimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empresas_manutencao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT,
    "responsavel" TEXT,
    "endereco" TEXT,
    "cnpj" TEXT,
    "observacoes" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "empresas_manutencao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manutencoes" (
    "id" SERIAL NOT NULL,
    "veiculoId" INTEGER NOT NULL,
    "motoristaId" INTEGER,
    "empresaId" INTEGER,
    "manutencaoProgramadaId" INTEGER,
    "data" TIMESTAMP(3) NOT NULL,
    "km" DECIMAL(10,2) NOT NULL,
    "descricao" TEXT NOT NULL,
    "motivo" TEXT,
    "valor" DECIMAL(10,2) NOT NULL,
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manutencoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manutencoes_programadas" (
    "id" SERIAL NOT NULL,
    "veiculoId" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "intervaloKm" INTEGER,
    "intervaloDias" INTEGER,
    "ultimaKm" DECIMAL(10,2),
    "ultimaData" TIMESTAMP(3),
    "status" "StatusManutencaoProgramada" NOT NULL DEFAULT 'PENDENTE',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manutencoes_programadas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "custos_internos" (
    "id" SERIAL NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "categoria" "CategoriaCustoInterno" NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "descricao" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custos_internos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vencimentos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "TipoVencimento" NOT NULL,
    "dataVencimento" TIMESTAMP(3) NOT NULL,
    "descricao" TEXT,
    "responsavel" TEXT,
    "veiculoId" INTEGER,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vencimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipamentos_comodato" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "valorReferencia" DECIMAL(10,2),
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "equipamentos_comodato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comodatos" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "responsavel" TEXT,
    "status" "StatusComodato" NOT NULL DEFAULT 'ABERTO',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechadoEm" TIMESTAMP(3),

    CONSTRAINT "comodatos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comodatos_movimentos" (
    "id" SERIAL NOT NULL,
    "comodatoId" INTEGER NOT NULL,
    "equipamentoId" INTEGER NOT NULL,
    "tipo" "TipoMovimentoComodato" NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comodatos_movimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alertas" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoAlerta" NOT NULL,
    "severidade" "SeveridadeAlerta" NOT NULL,
    "mensagem" TEXT NOT NULL,
    "entidade" TEXT,
    "registroId" INTEGER,
    "status" "StatusAlerta" NOT NULL DEFAULT 'PENDENTE',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvidoEm" TIMESTAMP(3),

    CONSTRAINT "alertas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "veiculos" ADD CONSTRAINT "veiculos_motoristaResponsavelId_fkey" FOREIGN KEY ("motoristaResponsavelId") REFERENCES "motoristas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auditorias" ADD CONSTRAINT "auditorias_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quilometragens" ADD CONSTRAINT "quilometragens_motoristaId_fkey" FOREIGN KEY ("motoristaId") REFERENCES "motoristas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quilometragens" ADD CONSTRAINT "quilometragens_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abastecimentos" ADD CONSTRAINT "abastecimentos_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abastecimentos" ADD CONSTRAINT "abastecimentos_motoristaId_fkey" FOREIGN KEY ("motoristaId") REFERENCES "motoristas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_motoristaId_fkey" FOREIGN KEY ("motoristaId") REFERENCES "motoristas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas_manutencao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_manutencaoProgramadaId_fkey" FOREIGN KEY ("manutencaoProgramadaId") REFERENCES "manutencoes_programadas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes_programadas" ADD CONSTRAINT "manutencoes_programadas_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "custos_internos" ADD CONSTRAINT "custos_internos_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vencimentos" ADD CONSTRAINT "vencimentos_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comodatos" ADD CONSTRAINT "comodatos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "ClienteExterno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comodatos_movimentos" ADD CONSTRAINT "comodatos_movimentos_comodatoId_fkey" FOREIGN KEY ("comodatoId") REFERENCES "comodatos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comodatos_movimentos" ADD CONSTRAINT "comodatos_movimentos_equipamentoId_fkey" FOREIGN KEY ("equipamentoId") REFERENCES "equipamentos_comodato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
