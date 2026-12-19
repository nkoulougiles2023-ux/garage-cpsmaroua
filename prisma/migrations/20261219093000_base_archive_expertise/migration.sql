-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "importeBase" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "informationsBase" JSONB,
ADD COLUMN     "sourceBase" TEXT;

-- AlterTable
ALTER TABLE "FicheExpertise" ADD COLUMN     "accessoiresEntree" TEXT,
ADD COLUMN     "accessoiresSortie" TEXT,
ADD COLUMN     "accessoiresVehicule" TEXT,
ADD COLUMN     "autoRadio" BOOLEAN,
ADD COLUMN     "cleMoteur" BOOLEAN,
ADD COLUMN     "compartimentMoteur" TEXT,
ADD COLUMN     "conclusion" TEXT,
ADD COLUMN     "couleur" TEXT,
ADD COLUMN     "cric" BOOLEAN,
ADD COLUMN     "eclairage" TEXT,
ADD COLUMN     "equipementsInterieur" TEXT,
ADD COLUMN     "essaiRoutier" TEXT,
ADD COLUMN     "etatCarrosserie" TEXT,
ADD COLUMN     "freinage" TEXT,
ADD COLUMN     "numeroMoteur" TEXT,
ADD COLUMN     "outils" TEXT,
ADD COLUMN     "pneumatiques" TEXT,
ADD COLUMN     "prochainControle" TIMESTAMP(3),
ADD COLUMN     "puissanceFiscale" TEXT,
ADD COLUMN     "radioVhf" BOOLEAN,
ADD COLUMN     "receptionFinaleDate" TIMESTAMP(3),
ADD COLUMN     "receptionFinaleNom" TEXT,
ADD COLUMN     "signatureReceptionFinale" TEXT,
ADD COLUMN     "suspension" TEXT,
ADD COLUMN     "taches" JSONB,
ADD COLUMN     "transmission" TEXT,
ADD COLUMN     "typeIntervention" TEXT,
ADD COLUMN     "typeVehicule" TEXT;

-- CreateTable
CREATE TABLE "ArchiveFacture" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "vehicleId" TEXT,
    "numeroSource" TEXT,
    "dateFacture" TIMESTAMP(3) NOT NULL,
    "dateSource" TEXT NOT NULL DEFAULT 'document',
    "montant" INTEGER NOT NULL,
    "montantHT" INTEGER,
    "montantTVA" INTEGER,
    "montantAIR" INTEGER,
    "montantIR" INTEGER,
    "mainOeuvre" INTEGER NOT NULL DEFAULT 0,
    "objet" TEXT,
    "isProforma" BOOLEAN NOT NULL DEFAULT false,
    "vehiculeImmat" TEXT,
    "vehiculeMarque" TEXT,
    "vehiculeChassis" TEXT,
    "lignes" JSONB NOT NULL,
    "sourceFiles" JSONB NOT NULL,
    "doublons" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchiveFacture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TarifReference" (
    "id" TEXT NOT NULL,
    "categorie" TEXT NOT NULL DEFAULT 'Entretien',
    "designation" TEXT NOT NULL,
    "reference" TEXT,
    "quantite" DOUBLE PRECISION,
    "prixUnitaire" INTEGER NOT NULL,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TarifReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ArchiveFacture_reference_key" ON "ArchiveFacture"("reference");

-- CreateIndex
CREATE INDEX "ArchiveFacture_clientId_dateFacture_idx" ON "ArchiveFacture"("clientId", "dateFacture");

-- CreateIndex
CREATE INDEX "ArchiveFacture_vehicleId_idx" ON "ArchiveFacture"("vehicleId");

-- CreateIndex
CREATE INDEX "ArchiveFacture_dateFacture_idx" ON "ArchiveFacture"("dateFacture");

-- CreateIndex
CREATE INDEX "TarifReference_designation_idx" ON "TarifReference"("designation");

-- CreateIndex
CREATE INDEX "TarifReference_categorie_idx" ON "TarifReference"("categorie");

-- AddForeignKey
ALTER TABLE "ArchiveFacture" ADD CONSTRAINT "ArchiveFacture_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArchiveFacture" ADD CONSTRAINT "ArchiveFacture_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;
