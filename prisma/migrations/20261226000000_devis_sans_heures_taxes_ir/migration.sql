-- Devis : la main-d'œuvre devient une ligne forfaitaire à prix unique, sans heures.
ALTER TABLE "DevisLigne" DROP COLUMN IF EXISTS "heures";

-- Bon de commande : IR optionnel (5,5 %) ajouté au total, au choix du contrôleur.
ALTER TABLE "BonCommande" ADD COLUMN IF NOT EXISTS "montantIR" INTEGER NOT NULL DEFAULT 0;
-- Normalisation des anciennes lignes « main d'œuvre » saisies en type PIECE :
-- elles deviennent la ligne forfaitaire MAIN_OEUVRE (prix = montant, sans quantité ni heures).
UPDATE "DevisLigne"
SET "type" = 'MAIN_OEUVRE', "quantite" = 1, "unite" = 'FORFAIT', "prixUnitaire" = "montant", "remisePourcent" = NULL
WHERE "type" <> 'MAIN_OEUVRE'
  AND UPPER("designation") LIKE '%MAIN%D%OEUVRE%';
