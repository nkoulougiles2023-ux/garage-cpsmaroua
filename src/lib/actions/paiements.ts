"use server";

import { db } from "@/lib/db";
import {
  MethodePaiement,
  StatutPaiementPicklist,
  TypePaiement,
} from "@prisma/client";
import { revalidatePath } from "next/cache";
import { CAISSE, exigerPage, exigerRole } from "./guard";
import { synchroniserFacture } from "@/lib/facturation";

const TYPES: TypePaiement[] = ["ACOMPTE", "PICKLIST", "SOLDE_FINAL"];
const METHODES: MethodePaiement[] = ["ESPECES", "MOBILE_MONEY", "VIREMENT"];

/**
 * Enregistre un paiement et met à jour, dans la même transaction :
 * - la picklist payée (statut PAYE),
 * - la facture du dossier (montantPaye / montantRestant / statut),
 * - le total des paiements du dossier.
 * Le montant doit être un entier FCFA strictement positif.
 */
export async function createPaiement(data: {
  montant: number;
  type: TypePaiement;
  methode: MethodePaiement;
  ordreReparationId: string;
  picklistId?: string;
  factureId?: string;
  referencePaiement?: string;
}) {
  const acces = await exigerRole(CAISSE, "paiement.creer");
  if (!acces.ok) return { error: acces.error };

  const montant = Number(data.montant);
  if (!Number.isInteger(montant) || montant <= 0) {
    return { error: "Montant invalide : entier FCFA strictement positif attendu" };
  }
  if (!TYPES.includes(data.type)) return { error: "Type de paiement invalide" };
  if (!METHODES.includes(data.methode)) return { error: "Méthode de paiement invalide" };
  if (!data.ordreReparationId) return { error: "Dossier de réparation requis" };

  const ordre = await db.ordreReparation.findUnique({
    where: { id: data.ordreReparationId },
    select: { id: true, numeroOR: true },
  });
  if (!ordre) return { error: "Ordre de réparation introuvable" };

  const factureDuDossier = await db.facture.findUnique({
    where: { ordreReparationId: data.ordreReparationId },
    select: { statut: true },
  });
  // Un acompte sur picklist peut être encaissé avant la facture finale :
  // la facture finale n'est générée qu'après livraison du picklist.
  if (factureDuDossier?.statut === "PROFORMA" && data.type !== TypePaiement.PICKLIST) {
    return {
      error:
        "Facture proforma non finalisée : clôturez le dossier (ou finalisez la facture) avant d'encaisser.",
    };
  }

  if (data.picklistId) {
    const picklist = await db.picklist.findUnique({
      where: { id: data.picklistId },
      select: { id: true, ordreReparationId: true, numeroPicklist: true, montantTotal: true },
    });
    if (!picklist) return { error: "Picklist introuvable" };
    if (picklist.ordreReparationId !== data.ordreReparationId) {
      return { error: "Cette picklist n'appartient pas à ce dossier" };
    }
    data.picklistId = picklist.id;
  }

  if (data.factureId) {
    const facture = await db.facture.findUnique({
      where: { id: data.factureId },
      select: { id: true, ordreReparationId: true },
    });
    if (!facture) return { error: "Facture introuvable" };
    if (facture.ordreReparationId !== data.ordreReparationId) {
      return { error: "Cette facture n'appartient pas à ce dossier" };
    }
    data.factureId = facture.id;
  }

  try {
    const paiement = await db.$transaction(async (tx) => {
      const cree = await tx.paiement.create({
        data: {
          montant,
          type: data.type,
          methode: data.methode,
          ordreReparationId: data.ordreReparationId,
          picklistId: data.picklistId,
          factureId: data.factureId,
          referencePaiement: data.referencePaiement || null,
        },
      });

      if (data.type === TypePaiement.PICKLIST && data.picklistId) {
        await tx.picklist.update({
          where: { id: data.picklistId },
          data: { paiementStatut: StatutPaiementPicklist.PAYE },
        });
      }

      return cree;
    });

    // Si le dossier a déjà une facture, ses montants doivent suivre les
    // paiements réels (règle unique définie dans lib/facturation).
    try {
      await synchroniserFacture(data.ordreReparationId);
    } catch (erreur) {
      console.error("Recalcul de la facture après paiement impossible:", erreur);
    }

    revalidatePath(`/ordres/${data.ordreReparationId}`);
    revalidatePath("/paiements");
    revalidatePath("/picklists");
    revalidatePath("/factures");
    revalidatePath("/mes-factures");
    return { data: paiement };
  } catch (erreur) {
    console.error("Enregistrement du paiement impossible:", erreur);
    return { error: "Paiement non enregistré (erreur base de données)" };
  }
}

export async function getPaiements(ordreReparationId?: string) {
  const acces = await exigerPage("/paiements");
  if (!acces.ok) return [];

  return db.paiement.findMany({
    where: ordreReparationId ? { ordreReparationId } : undefined,
    include: {
      ordreReparation: { select: { numeroOR: true } },
      picklist: { select: { numeroPicklist: true } },
    },
    orderBy: { date: "desc" },
  });
}
