-- Devis : la main-d'œuvre devient une ligne forfaitaire à prix unique, sans heures.
ALTER TABLE "DevisLigne" DROP COLUMN IF EXISTS "heures";

-- Bon de commande : IR optionnel (5,5 %) ajouté au total, au choix du contrôleur.
ALTER TABLE "BonCommande" ADD COLUMN IF NOT EXISTS "montantIR" INTEGER NOT NULL DEFAULT 0;
