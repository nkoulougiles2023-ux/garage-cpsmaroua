-- CreateEnum
CREATE TYPE "EtapeProcessus" AS ENUM ('ENREGISTREMENT', 'EXPERTISE', 'DEVIS', 'BON_COMMANDE', 'PROFORMA', 'TRAVAUX', 'FACTURE', 'LIVRAISON', 'CLOTURE');

-- CreateEnum
CREATE TYPE "StatutDevis" AS ENUM ('BROUILLON', 'ENVOYE', 'ACCEPTE', 'REFUSE', 'EXPIRE');

-- CreateEnum
CREATE TYPE "TypeLigneDevis" AS ENUM ('PIECE', 'MAIN_OEUVRE', 'FOURNITURE', 'SERVICE');

-- CreateEnum
CREATE TYPE "SourceBonCommande" AS ENUM ('EMAIL', 'PRESENTIEL');

-- CreateEnum
CREATE TYPE "StatutBordereau" AS ENUM ('BROUILLON', 'SIGNE', 'LIVRE');

-- AlterTable
ALTER TABLE "BonCommande" ADD COLUMN     "dateBon" TIMESTAMP(3),
ADD COLUMN     "devisId" TEXT,
ADD COLUMN     "objet" TEXT,
ADD COLUMN     "source" "SourceBonCommande" NOT NULL DEFAULT 'PRESENTIEL';

-- AlterTable
ALTER TABLE "Facture" ADD COLUMN     "dateEcheance" TIMESTAMP(3),
ADD COLUMN     "dateProforma" TIMESTAMP(3),
ADD COLUMN     "libelleRetenue" TEXT,
ADD COLUMN     "lignes" JSONB,
ADD COLUMN     "proformaNumero" TEXT,
ADD COLUMN     "retenuePourcent" DOUBLE PRECISION,
ADD COLUMN     "tvaPourcent" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "OrdreReparation" ADD COLUMN     "etape" "EtapeProcessus" NOT NULL DEFAULT 'ENREGISTREMENT';

-- CreateTable
CREATE TABLE "FicheEnregistrement" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "ordreReparationId" TEXT NOT NULL,
    "dateEntree" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientNom" TEXT NOT NULL,
    "clientTelephone" TEXT,
    "clientEmail" TEXT,
    "clientAdresse" TEXT,
    "vehiculeMarque" TEXT NOT NULL,
    "vehiculeModele" TEXT,
    "immatriculation" TEXT NOT NULL,
    "numeroChassis" TEXT,
    "datePremiereMiseCirculation" TIMESTAMP(3),
    "carburant" TEXT,
    "typeVehicule" TEXT,
    "kilometrage" INTEGER NOT NULL,
    "service" TEXT,
    "numeroDS" TEXT,
    "pannesDeclarees" TEXT,
    "informationsComplementaires" TEXT,
    "commentaires" TEXT,
    "objetsValeur" TEXT,
    "etatPneus" JSONB,
    "etatJantes" JSONB,
    "documents" JSONB,
    "interieur" JSONB,
    "elementsAbimes" JSONB,
    "niveauCarburant" TEXT,
    "receptionnisteNom" TEXT,
    "chauffeurNom" TEXT,
    "responsableGarageNom" TEXT,
    "signatureReceptionniste" TEXT,
    "signatureChauffeur" TEXT,
    "signatureResponsable" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FicheEnregistrement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FicheExpertise" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "ordreReparationId" TEXT NOT NULL,
    "dateExpertise" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientNom" TEXT NOT NULL,
    "vehiculeMarque" TEXT NOT NULL,
    "vehiculeModele" TEXT,
    "immatriculation" TEXT NOT NULL,
    "numeroChassis" TEXT,
    "datePremiereMiseCirculation" TIMESTAMP(3),
    "kilometrage" INTEGER,
    "carburant" TEXT,
    "mission" TEXT NOT NULL,
    "problemesConstates" TEXT,
    "analyse" TEXT,
    "recommandations" TEXT,
    "piecesAProposer" JSONB,
    "heuresEstimees" DECIMAL(65,30),
    "priorite" TEXT,
    "mecanicienNom" TEXT,
    "signatureMecanicien" TEXT,
    "signatureChefGarage" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FicheExpertise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Devis" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "ordreReparationId" TEXT NOT NULL,
    "dateDevis" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateValidite" TIMESTAMP(3),
    "validiteJours" INTEGER NOT NULL DEFAULT 30,
    "statut" "StatutDevis" NOT NULL DEFAULT 'BROUILLON',
    "objet" TEXT,
    "notes" TEXT,
    "conditions" TEXT,
    "tvaPourcent" DOUBLE PRECISION,
    "retenuePourcent" DOUBLE PRECISION,
    "libelleRetenue" TEXT,
    "montantHT" INTEGER NOT NULL DEFAULT 0,
    "montantTVA" INTEGER NOT NULL DEFAULT 0,
    "montantRetenue" INTEGER NOT NULL DEFAULT 0,
    "montantTTC" INTEGER NOT NULL DEFAULT 0,
    "netAPayer" INTEGER NOT NULL DEFAULT 0,
    "decisionAt" TIMESTAMP(3),
    "signatureClient" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Devis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DevisLigne" (
    "id" TEXT NOT NULL,
    "devisId" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 0,
    "type" "TypeLigneDevis" NOT NULL DEFAULT 'PIECE',
    "designation" TEXT NOT NULL,
    "reference" TEXT,
    "quantite" DECIMAL(65,30) NOT NULL DEFAULT 1,
    "unite" TEXT,
    "prixUnitaire" INTEGER NOT NULL DEFAULT 0,
    "remisePourcent" DOUBLE PRECISION,
    "heures" DECIMAL(65,30),
    "montant" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DevisLigne_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BordereauLivraison" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "ordreReparationId" TEXT NOT NULL,
    "dateLivraison" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "service" TEXT,
    "lignes" JSONB,
    "observation" TEXT,
    "clientNom" TEXT,
    "signatureClient" TEXT,
    "signatureVigile" TEXT,
    "livrePar" TEXT,
    "statut" "StatutBordereau" NOT NULL DEFAULT 'BROUILLON',
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BordereauLivraison_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FicheEnregistrement_numero_key" ON "FicheEnregistrement"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "FicheEnregistrement_ordreReparationId_key" ON "FicheEnregistrement"("ordreReparationId");

-- CreateIndex
CREATE UNIQUE INDEX "FicheExpertise_numero_key" ON "FicheExpertise"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "FicheExpertise_ordreReparationId_key" ON "FicheExpertise"("ordreReparationId");

-- CreateIndex
CREATE UNIQUE INDEX "Devis_numero_key" ON "Devis"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "Devis_ordreReparationId_key" ON "Devis"("ordreReparationId");

-- CreateIndex
CREATE INDEX "DevisLigne_devisId_ordre_idx" ON "DevisLigne"("devisId", "ordre");

-- CreateIndex
CREATE UNIQUE INDEX "BordereauLivraison_numero_key" ON "BordereauLivraison"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "BordereauLivraison_ordreReparationId_key" ON "BordereauLivraison"("ordreReparationId");

-- CreateIndex
CREATE UNIQUE INDEX "BonCommande_devisId_key" ON "BonCommande"("devisId");

-- AddForeignKey
ALTER TABLE "BonCommande" ADD CONSTRAINT "BonCommande_devisId_fkey" FOREIGN KEY ("devisId") REFERENCES "Devis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FicheEnregistrement" ADD CONSTRAINT "FicheEnregistrement_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FicheEnregistrement" ADD CONSTRAINT "FicheEnregistrement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FicheExpertise" ADD CONSTRAINT "FicheExpertise_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FicheExpertise" ADD CONSTRAINT "FicheExpertise_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Devis" ADD CONSTRAINT "Devis_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Devis" ADD CONSTRAINT "Devis_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DevisLigne" ADD CONSTRAINT "DevisLigne_devisId_fkey" FOREIGN KEY ("devisId") REFERENCES "Devis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BordereauLivraison" ADD CONSTRAINT "BordereauLivraison_ordreReparationId_fkey" FOREIGN KEY ("ordreReparationId") REFERENCES "OrdreReparation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BordereauLivraison" ADD CONSTRAINT "BordereauLivraison_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

