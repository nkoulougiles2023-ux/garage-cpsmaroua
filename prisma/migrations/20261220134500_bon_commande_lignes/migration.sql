-- Lignes de travaux / pièces du bon de commande (BC produit par le contrôleur)
ALTER TABLE "BonCommande" ADD COLUMN IF NOT EXISTS "lignes" JSONB;
