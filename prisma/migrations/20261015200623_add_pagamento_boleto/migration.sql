-- CreateTable
CREATE TABLE "pagamentos_boletos" (
    "id" SERIAL NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "dataPagamento" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "observacao" TEXT,
    "pedidoExternoId" INTEGER,
    "pedidoDeliveryId" INTEGER,
    "usuarioBaixaId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pagamentos_boletos_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "pagamentos_boletos" ADD CONSTRAINT "pagamentos_boletos_pedidoExternoId_fkey" FOREIGN KEY ("pedidoExternoId") REFERENCES "PedidoExterno"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamentos_boletos" ADD CONSTRAINT "pagamentos_boletos_pedidoDeliveryId_fkey" FOREIGN KEY ("pedidoDeliveryId") REFERENCES "PedidoDelivery"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamentos_boletos" ADD CONSTRAINT "pagamentos_boletos_usuarioBaixaId_fkey" FOREIGN KEY ("usuarioBaixaId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
