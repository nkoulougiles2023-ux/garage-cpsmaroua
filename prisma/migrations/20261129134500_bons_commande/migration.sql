-- CreateEnum
CREATE TYPE "StatutBonCommande" AS ENUM ('RECU', 'EN_COURS', 'TERMINE', 'REGLE', 'ANNULE');

-- CreateTable
CREATE TABLE "BonCommande" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "ordreReparationId" TEXT,
    "montant" INTEGER,
    "montantRegle" INTEGER NOT NULL DEFAULT 0,
    "dateReception" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateEcheance" TIMESTAMP(3),
    "dateReglement" TIMESTAMP(3),
    "dernierRelance" TIMESTAMP(3),
    "statut" "StatutBonCommande" NOT NULL DEFAULT 'RECU',
    "notes" TEXT,
    "fichierNom" TEXT,
    "fichierType" TEXT,
    "fichierTaille" INTEGER,
    "fichierData" BYTEA,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BonCommande_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BonCommande_clientId_idx" ON "BonCommande"("clientId");

-- CreateIndex
CREATE INDEX "BonCommande_statut_idx" ON "BonCommande"("statut");

-- CreateIndex
CREATE INDEX "BonCommande_dateEcheance_idx" ON "BonCommande"("dateEcheance");

-- AddForeignKey
ALTER TABLE "BonCommande" ADD CONSTRAINT "BonCommande_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BonCommande" ADD CONSTRAINT "BonCommande_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BonCommande" ADD CONSTRAINT "BonCommande_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
