-- AlterTable
CREATE SEQUENCE clientedelivery_id_seq;
ALTER TABLE "ClienteDelivery" ADD COLUMN     "complemento" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'ativo',
ALTER COLUMN "id" SET DEFAULT nextval('clientedelivery_id_seq');
ALTER SEQUENCE clientedelivery_id_seq OWNED BY "ClienteDelivery"."id";
