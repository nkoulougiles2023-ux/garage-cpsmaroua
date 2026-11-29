"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { CAISSE, PERSONNEL, exigerRole } from "./guard";
import { assurerFacture } from "@/lib/facturation";

/**
 * Émet (ou réactualise) la facture d'un dossier. Refuse un dossier sans
 * montant facturable pour éviter une facture à 0 FCFA.
 */
export async function createFacture(ordreReparationId: string) {
  const acces = await exigerRole(CAISSE);
  if (!acces.ok) return { error: acces.error };

  const resultat = await assurerFacture(ordreReparationId);
  if ("error" in resultat) return resultat;

  revalidatePath(`/ordres/${ordreReparationId}`);
  revalidatePath("/factures");
  revalidatePath("/mes-factures");
  return resultat;
}

export async function getFactures() {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  return db.facture.findMany({
    include: {
      ordreReparation: { select: { numeroOR: true } },
      client: true,
    },
    orderBy: { dateEmission: "desc" },
  });
}
