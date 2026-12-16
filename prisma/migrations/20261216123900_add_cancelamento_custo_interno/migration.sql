-- CreateEnum
CREATE TYPE "StatusCustoInterno" AS ENUM ('ATIVO', 'CANCELADO');

-- AlterTable
ALTER TABLE "custos_internos" ADD COLUMN     "canceladoEm" TIMESTAMP(3),
ADD COLUMN     "motivoCancelamento" TEXT,
ADD COLUMN     "status" "StatusCustoInterno" NOT NULL DEFAULT 'ATIVO';
