"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { exigerPage, exigerRole } from "./guard";

/**
 * Entrée de stock : créée en attente de validation par le contrôleur.
 * Quantité entière strictement positive obligatoire.
 */
export async function createStockEntry(data: {
  pieceId: string;
  quantite: number;
  motif?: string;
}) {
  const acces = await exigerRole(["ADMIN", "MAGASINIER"], "stock.entree");
  if (!acces.ok) return { error: acces.error };

  const quantite = Number(data.quantite);
  if (!Number.isInteger(quantite) || quantite <= 0 || quantite > 100_000) {
    return { error: "Quantité invalide : entier strictement positif attendu" };
  }

  const piece = await db.piece.findUnique({
    where: { id: data.pieceId },
    select: { id: true, designation: true },
  });
  if (!piece) return { error: "Pièce introuvable" };

  await db.mouvementStock.create({
    data: {
      pieceId: piece.id,
      type: "ENTREE",
      quantite,
      motif: data.motif?.trim() || "Entrée de stock",
      statutValidation: "EN_ATTENTE",
      effectueParId: acces.userId,
    },
  });

  revalidatePath("/magasin");
  revalidatePath("/magasin/mouvements");
  revalidatePath("/controleur");
  return { data: { success: true } };
}

/**
 * Validation d'une entrée de stock : le mouvement est verrouillé par une mise à
 * jour conditionnelle (EN_ATTENTE), puis le stock est incrémenté dans la même
 * transaction. Deux validations simultanées ne peuvent pas créditer deux fois.
 */
export async function validateStockEntry(mouvementId: string) {
  const acces = await exigerRole(["CONTROLEUR", "ADMIN"], "stock.valider");
  if (!acces.ok) return { error: acces.error };

  try {
    await db.$transaction(async (tx) => {
      const mouvement = await tx.mouvementStock.findUnique({
        where: { id: mouvementId },
        select: { id: true, pieceId: true, quantite: true, type: true },
      });
      if (!mouvement) throw new Error("Mouvement introuvable");
      if (mouvement.type !== "ENTREE") throw new Error("Seule une entrée peut être validée");
      if (mouvement.quantite <= 0) throw new Error("Quantité de mouvement invalide");

      const verrou = await tx.mouvementStock.updateMany({
        where: { id: mouvementId, statutValidation: "EN_ATTENTE" },
        data: {
          statutValidation: "VALIDE",
          valideParId: acces.userId,
          dateValidation: new Date(),
        },
      });
      if (verrou.count === 0) throw new Error("Ce mouvement a déjà été traité");

      await tx.piece.update({
        where: { id: mouvement.pieceId },
        data: { quantiteEnStock: { increment: mouvement.quantite } },
      });
    });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "Validation impossible";
    return { error: message };
  }

  revalidatePath("/magasin");
  revalidatePath("/magasin/mouvements");
  revalidatePath("/controleur");
  revalidatePath("/magasin/alertes");
  return { data: { success: true } };
}

export async function rejectStockEntry(mouvementId: string) {
  const acces = await exigerRole(["CONTROLEUR", "ADMIN"], "stock.valider");
  if (!acces.ok) return { error: acces.error };

  const verrou = await db.mouvementStock.updateMany({
    where: { id: mouvementId, statutValidation: "EN_ATTENTE" },
    data: {
      statutValidation: "REJETE",
      valideParId: acces.userId,
      dateValidation: new Date(),
    },
  });
  if (verrou.count === 0) return { error: "Ce mouvement a déjà été traité" };

  revalidatePath("/magasin");
  revalidatePath("/magasin/mouvements");
  revalidatePath("/controleur");
  return { data: { success: true } };
}

export async function getMouvementsStock(type?: "ENTREE" | "SORTIE") {
  const acces = await exigerPage("/magasin/mouvements");
  if (!acces.ok) return [];

  return db.mouvementStock.findMany({
    where: {
      ...(type ? { type } : {}),
      OR: [{ statutValidation: "VALIDE" }, { type: "SORTIE" }],
    },
    include: {
      piece: { select: { codeBarre: true, designation: true } },
      effectuePar: { select: { nom: true, prenom: true } },
      picklist: { select: { numeroPicklist: true } },
    },
    orderBy: { date: "desc" },
    take: 200,
  });
}
