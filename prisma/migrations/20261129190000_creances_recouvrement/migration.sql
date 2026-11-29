-- CreateEnum
CREATE TYPE "StatutCreance" AS ENUM ('EN_COURS', 'SOLDEE', 'ANNULEE');

-- CreateTable
CREATE TABLE "Creance" (
    "id" TEXT NOT NULL,
    "factureId" TEXT NOT NULL,
    "ordreReparationId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "montantInitial" INTEGER NOT NULL,
    "montantPayeSortie" INTEGER NOT NULL DEFAULT 0,
    "motif" TEXT,
    "autoriseParId" TEXT NOT NULL,
    "dateSortie" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dernierRelance" TIMESTAMP(3),
    "statut" "StatutCreance" NOT NULL DEFAULT 'EN_COURS',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Creance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EcheanceCreance" (
    "id" TEXT NOT NULL,
    "creanceId" TEXT NOT NULL,
    "dateEcheance" TIMESTAMP(3) NOT NULL,
    "montant" INTEGER NOT NULL,
    "ordre" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EcheanceCreance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Creance_factureId_key" ON "Creance"("factureId");

-- CreateIndex
CREATE UNIQUE INDEX "Creance_ordreReparationId_key" ON "Creance"("ordreReparationId");

-- CreateIndex
CREATE INDEX "Creance_statut_idx" ON "Creance"("statut");

-- CreateIndex
CREATE INDEX "Creance_clientId_idx" ON "Creance"("clientId");

-- CreateIndex
CREATE INDEX "EcheanceCreance_creanceId_ordre_idx" ON "EcheanceCreance"("creanceId", "ordre");

-- AddForeignKey
ALTER TABLE "Creance" ADD CONSTRAINT "Creance_factureId_fkey" FOREIGN KEY ("factureId") REFERENCES "Facture"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Creance" ADD CONSTRAINT "Creance_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Creance" ADD CONSTRAINT "Creance_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Creance" ADD CONSTRAINT "Creance_autoriseParId_fkey" FOREIGN KEY ("autoriseParId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EcheanceCreance" ADD CONSTRAINT "EcheanceCreance_creanceId_fkey" FOREIGN KEY ("creanceId") REFERENCES "Creance"("id") ON DELETE CASCADE ON UPDATE CASCADE;
