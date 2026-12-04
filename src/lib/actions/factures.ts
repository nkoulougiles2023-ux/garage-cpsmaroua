"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { CAISSE, exigerPage, exigerRole } from "./guard";
import { assurerFacture, creerFactureProforma } from "@/lib/facturation";

/**
 * Émet une facture PROFORMA pour un dossier en cours (document préalable
 * demandé par certaines sociétés). Elle sera finalisée à la clôture.
 */
export async function emettreProforma(ordreReparationId: string) {
  const acces = await exigerRole(CAISSE);
  if (!acces.ok) return { error: acces.error };

  const resultat = await creerFactureProforma(ordreReparationId);
  if ("error" in resultat) return resultat;

  revalidatePath(`/ordres/${ordreReparationId}`);
  revalidatePath("/factures");
  return resultat;
}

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
  const acces = await exigerPage("/factures");
  if (!acces.ok) return [];

  return db.facture.findMany({
    include: {
      ordreReparation: { select: { numeroOR: true } },
      client: true,
      creance: { select: { id: true, statut: true, montantInitial: true } },
    },
    orderBy: { dateEmission: "desc" },
  });
}
