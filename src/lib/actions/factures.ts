"use server";

import { db } from "@/lib/db";
import { generateNumeroFacture } from "@/lib/utils/numbering";
import { revalidatePath } from "next/cache";
import { Prisma, StatutPicklist } from "@prisma/client";
import { CAISSE, PERSONNEL, exigerRole } from "./guard";

/** Statuts de picklist qui comptent dans la facture (pièces remises ou prêtes). */
const PICKLISTS_FACTUREES: StatutPicklist[] = ["SIGNE", "DELIVRE"];

/**
 * Émet la facture d'un dossier : pièces = Σ picklists signées/livrées,
 * main-d'œuvre = Σ du même ensemble de picklists (le taux est figé sur la picklist).
 * Idempotent : une facture déjà émise est renvoyée sans être recréée.
 */
export async function createFacture(ordreReparationId: string) {
  const acces = await exigerRole(CAISSE);
  if (!acces.ok) return { error: acces.error };

  try {
    const ordre = await db.ordreReparation.findUnique({
      where: { id: ordreReparationId },
      include: {
        vehicle: { include: { client: true } },
        picklists: true,
        paiements: true,
        facture: true,
      },
    });

    if (!ordre) return { error: "OR non trouvé" };
    if (ordre.facture) return { data: ordre.facture, dejaExistante: true };

    const picklists = ordre.picklists.filter((pk) => PICKLISTS_FACTUREES.includes(pk.statut));

    const montantPieces = picklists.reduce((somme, pk) => {
      // Anciennes picklists (avant découpage pièces/main-d'œuvre) : le total
      // représentait les pièces, la main-d'œuvre n'était pas suivie.
      const legacy = pk.montantPieces === 0 && pk.montantMainOeuvre === 0 && pk.montantTotal > 0;
      return somme + Math.round(legacy ? pk.montantTotal : pk.montantPieces);
    }, 0);

    const montantMainOeuvre = picklists.reduce(
      (somme, pk) => somme + Math.round(pk.montantMainOeuvre),
      0
    );

    const montantTotal = montantPieces + montantMainOeuvre;
    const montantPaye = ordre.paiements.reduce((somme, p) => somme + p.montant, 0);
    const montantRestant = montantTotal - montantPaye;

    const numeroFacture = await generateNumeroFacture();

    const facture = await db.facture.create({
      data: {
        numeroFacture,
        ordreReparationId,
        clientId: ordre.vehicle.client.id,
        montantPieces,
        montantMainOeuvre,
        montantTotal,
        montantPaye,
        montantRestant,
        statut: montantRestant <= 0 ? "PAYEE" : "EN_ATTENTE",
      },
    });

    revalidatePath(`/ordres/${ordreReparationId}`);
    revalidatePath("/factures");
    return { data: facture };
  } catch (erreur) {
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
      const existante = await db.facture.findUnique({ where: { ordreReparationId } });
      if (existante) return { data: existante, dejaExistante: true };
    }
    console.error("Émission de la facture impossible:", erreur);
    return { error: "Facture non émise (erreur base de données)" };
  }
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
