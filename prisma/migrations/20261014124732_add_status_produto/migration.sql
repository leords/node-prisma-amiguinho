-- AlterTable
ALTER TABLE "cargas" ALTER COLUMN "status" SET DEFAULT 'pendente';

-- AlterTable
ALTER TABLE "produtos" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'ativo';
