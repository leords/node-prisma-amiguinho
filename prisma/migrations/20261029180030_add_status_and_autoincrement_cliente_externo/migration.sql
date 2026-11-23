-- AlterTable
CREATE SEQUENCE clienteexterno_id_seq;
ALTER TABLE "ClienteExterno" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'ativo',
ALTER COLUMN "id" SET DEFAULT nextval('clienteexterno_id_seq');
ALTER SEQUENCE clienteexterno_id_seq OWNED BY "ClienteExterno"."id";
