-- CreateEnum
CREATE TYPE "TypeClientFacturation" AS ENUM ('PARTICULIER', 'ENTREPRISE', 'ONG', 'ADMINISTRATION');

-- CreateEnum
CREATE TYPE "ModeleFacture" AS ENUM ('STANDARD', 'PROFORMA');

-- AlterEnum
ALTER TYPE "StatutFacture" ADD VALUE 'PROFORMA';

-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "afficherDetail" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "afficherServices" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "attestationServicesFaits" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "compteurFacture" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "delaiPaiement" TEXT,
ADD COLUMN     "doitMentions" TEXT,
ADD COLUMN     "garantie" TEXT,
ADD COLUMN     "libelleRetenue" TEXT,
ADD COLUMN     "modePaiement" TEXT,
ADD COLUMN     "modeleFacture" "ModeleFacture" NOT NULL DEFAULT 'STANDARD',
ADD COLUMN     "modeleNumero" TEXT,
ADD COLUMN     "prefixeFacture" TEXT,
ADD COLUMN     "retenuePourcent" DOUBLE PRECISION,
ADD COLUMN     "tvaPourcent" DOUBLE PRECISION,
ADD COLUMN     "typeClient" "TypeClientFacturation" NOT NULL DEFAULT 'PARTICULIER';
