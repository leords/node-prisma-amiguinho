-- AlterTable
ALTER TABLE "ClienteDelivery" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "ClienteExterno" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "PedidoExterno" ADD COLUMN     "dataCarregada" TIMESTAMP(3),
ADD COLUMN     "dataEntrega" TIMESTAMP(3),
ADD COLUMN     "latitudeEntrega" DOUBLE PRECISION,
ADD COLUMN     "longitudeEntrega" DOUBLE PRECISION,
ADD COLUMN     "precisaoGps" DOUBLE PRECISION;
