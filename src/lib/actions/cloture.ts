"use server";

import { db } from "@/lib/db";
import { generateNumeroCloture } from "@/lib/utils/numbering";
import { StatutOR } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { exigerRole, signatureValide } from "./guard";
import { assurerFacture } from "@/lib/facturation";

/**
 * Clôture du dossier par le contrôleur : fiche de clôture + passage de l'OR
 * en CLOTURE, dans une seule transaction. Refuse un dossier non démarré ou
 * déjà clôturé, et refuse une signature vide ou mal formée.
 */
export async function createFicheCloture(ordreReparationId: string, signatureControleur: string) {
  const acces = await exigerRole(["ADMIN", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  if (!signatureValide(signatureControleur)) {
    return { error: "Signature du contrôleur requise" };
  }

  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreReparationId },
    include: { ficheCloture: true, facture: true },
  });
  if (!ordre) return { error: "OR non trouvé" };
  if (ordre.ficheCloture) return { error: "Ce dossier est déjà clôturé" };
  if (ordre.statut === StatutOR.CLOTURE) return { error: "Ce dossier est déjà clôturé" };

  try {
    const numeroCloture = await generateNumeroCloture();
    const fiche = await db.$transaction(async (tx) => {
      const creee = await tx.ficheCloture.create({
        data: {
          numeroCloture,
          ordreReparationId,
          signatureControleur,
        },
      });
      await tx.ordreReparation.update({
        where: { id: ordreReparationId },
        data: {
          statut: StatutOR.CLOTURE,
          dateSortie: new Date(),
          signatureControleur,
        },
      });
      return creee;
    });

    // La facture est émise avec la clôture (idempotent si déjà émise).
    const facture = await assurerFacture(ordreReparationId);

    revalidatePath(`/ordres/${ordreReparationId}`);
    revalidatePath("/ordres");
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    revalidatePath("/mes-factures");

    if ("error" in facture) {
      return {
        data: fiche,
        avertissement: `Dossier clôturé, mais facture non émise : ${facture.error}`,
      };
    }
    return { data: fiche, facture: facture.data };
  } catch (erreur) {
    console.error("Clôture impossible:", erreur);
    return { error: "Clôture impossible (erreur base de données)" };
  }
}

export async function signFicheClotureAdmin(ficheId: string, signatureAdmin: string) {
  const acces = await exigerRole(["ADMIN"]);
  if (!acces.ok) return { error: acces.error };
  if (!signatureValide(signatureAdmin)) return { error: "Signature de l'admin requise" };

  const fiche = await db.ficheCloture.findUnique({ where: { id: ficheId } });
  if (!fiche) return { error: "Fiche de clôture introuvable" };
  if (fiche.signatureAdmin) return { error: "Fiche déjà signée par l'admin" };

  const miseAJour = await db.ficheCloture.updateMany({
    where: { id: ficheId, signatureAdmin: null },
    data: { signatureAdmin },
  });
  if (miseAJour.count === 0) return { error: "Fiche déjà signée par l'admin" };

  revalidatePath(`/ordres/${fiche.ordreReparationId}`);
  revalidatePath("/ordres");
  return { data: { success: true } };
}
