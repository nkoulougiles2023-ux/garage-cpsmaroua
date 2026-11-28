-- Boutique en ligne : catalogue public, commandes de pièces, demandes de devis

-- Extensions du catalogue pièces
ALTER TABLE "Piece" ADD COLUMN "description" TEXT;
ALTER TABLE "Piece" ADD COLUMN "enVenteEnLigne" BOOLEAN NOT NULL DEFAULT true;

-- Nouveaux enums
CREATE TYPE "StatutCommande" AS ENUM ('EN_ATTENTE_PAIEMENT', 'PAIEMENT_EN_VERIFICATION', 'PAYEE', 'ANNULEE');
CREATE TYPE "ModePaiementBoutique" AS ENUM ('ORANGE_MONEY', 'RETRAIT_ATELIER');
CREATE TYPE "LivraisonBoutique" AS ENUM ('RETRAIT', 'MAROUA', 'AUTRE_VILLE');
CREATE TYPE "StatutDemandeDevis" AS ENUM ('NOUVELLE', 'TRAITEE');

-- Commandes
CREATE TABLE "Commande" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "nomClient" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT,
    "ville" TEXT NOT NULL DEFAULT 'Maroua',
    "adresse" TEXT,
    "note" TEXT,
    "modePaiement" "ModePaiementBoutique" NOT NULL DEFAULT 'ORANGE_MONEY',
    "livraison" "LivraisonBoutique" NOT NULL DEFAULT 'RETRAIT',
    "statut" "StatutCommande" NOT NULL DEFAULT 'EN_ATTENTE_PAIEMENT',
    "sousTotal" INTEGER NOT NULL DEFAULT 0,
    "fraisLivraison" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "referenceOrange" TEXT,
    "notifTokenOrange" TEXT,
    "orderIdOrange" TEXT,
    "urlPaiement" TEXT,
    "referenceDeclaree" TEXT,
    "motifAnnulation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Commande_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CommandeLigne" (
    "id" TEXT NOT NULL,
    "commandeId" TEXT NOT NULL,
    "pieceId" TEXT,
    "designation" TEXT NOT NULL,
    "categorie" TEXT,
    "prixUnitaire" INTEGER NOT NULL,
    "quantite" INTEGER NOT NULL,

    CONSTRAINT "CommandeLigne_pkey" PRIMARY KEY ("id")
);

-- Demandes de devis (formulaire public)
CREATE TABLE "DemandeDevis" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT,
    "service" TEXT,
    "vehicule" TEXT,
    "message" TEXT,
    "statut" "StatutDemandeDevis" NOT NULL DEFAULT 'NOUVELLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemandeDevis_pkey" PRIMARY KEY ("id")
);

-- Uniques et index
CREATE UNIQUE INDEX "Commande_numero_key" ON "Commande"("numero");
CREATE INDEX "Commande_telephone_idx" ON "Commande"("telephone");
CREATE INDEX "Commande_statut_idx" ON "Commande"("statut");
CREATE INDEX "Commande_createdAt_idx" ON "Commande"("createdAt");
CREATE INDEX "CommandeLigne_commandeId_idx" ON "CommandeLigne"("commandeId");
CREATE INDEX "DemandeDevis_statut_idx" ON "DemandeDevis"("statut");
CREATE INDEX "DemandeDevis_createdAt_idx" ON "DemandeDevis"("createdAt");

-- Clés étrangères
ALTER TABLE "CommandeLigne" ADD CONSTRAINT "CommandeLigne_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "Commande"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommandeLigne" ADD CONSTRAINT "CommandeLigne_pieceId_fkey" FOREIGN KEY ("pieceId") REFERENCES "Piece"("id") ON DELETE SET NULL ON UPDATE CASCADE;
