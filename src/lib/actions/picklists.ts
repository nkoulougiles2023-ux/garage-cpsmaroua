"use server";

import { db } from "@/lib/db";
import { generateNumeroPicklist } from "@/lib/utils/numbering";
import { Prisma, StatutPicklist, StatutPaiementPicklist } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { synchroniserFacture } from "@/lib/facturation";
import { createNotificationForAllStaff, createNotificationForRole } from "./notifications";
import { PERSONNEL, exigerPage, exigerRole, signatureValide } from "./guard";

/**
 * Création d'une picklist : les prix unitaires sont relus au magasin (le client
 * ne les impose pas), les quantités sont bornées au stock disponible, et les
 * totaux sont recalculés côté serveur.
 */
export async function createPicklist(data: {
  ordreReparationId: string;
  mecanicienNom: string;
  tauxHoraire: number;
  items: {
    pieceId: string;
    quantite: number;
    prixUnitaire?: number;
    tacheId?: string | null;
    heuresMainOeuvre?: number;
  }[];
}) {
  const acces = await exigerRole(["CONTROLEUR", "ADMIN", "RECEPTIONNISTE"], "picklist.creer");
  if (!acces.ok) return { error: acces.error };

  const tauxHoraire = Number(data.tauxHoraire);
  if (!Number.isInteger(tauxHoraire) || tauxHoraire <= 0) {
    return { error: "Taux horaire invalide" };
  }
  if (!data.mecanicienNom || data.mecanicienNom.trim().length < 2) {
    return { error: "Nom du mécanicien requis" };
  }
  if (!Array.isArray(data.items) || data.items.length === 0) {
    return { error: "Ajoutez au moins une pièce" };
  }

  const ordre = await db.ordreReparation.findUnique({
    where: { id: data.ordreReparationId },
    select: { id: true },
  });
  if (!ordre) return { error: "OR introuvable" };

  const pieces = await db.piece.findMany({
    where: { id: { in: data.items.map((item) => item.pieceId) } },
    select: { id: true, prixUnitaire: true, quantiteEnStock: true, designation: true },
  });
  const parId = new Map(pieces.map((piece) => [piece.id, piece]));

  const items: {
    pieceId: string;
    quantite: number;
    prixUnitaire: number;
    tacheId: string | null;
    heuresMainOeuvre: number;
  }[] = [];

  for (const item of data.items) {
    const piece = parId.get(item.pieceId);
    if (!piece) return { error: "Une pièce sélectionnée n'existe plus au magasin" };
    const quantite = Number(item.quantite);
    if (!Number.isInteger(quantite) || quantite <= 0) {
      return { error: `Quantité invalide pour « ${piece.designation} »` };
    }
    if (quantite > piece.quantiteEnStock) {
      return {
        error: `Stock insuffisant pour « ${piece.designation} » (${piece.quantiteEnStock} disponible)`,
      };
    }
    const heures = Number(item.heuresMainOeuvre ?? 0);
    if (!Number.isFinite(heures) || heures < 0 || heures > 1000) {
      return { error: `Heures de main-d'œuvre invalides pour « ${piece.designation} »` };
    }
    items.push({
      pieceId: piece.id,
      quantite,
      prixUnitaire: piece.prixUnitaire,
      tacheId: item.tacheId ?? null,
      heuresMainOeuvre: Math.round(heures * 100) / 100,
    });
  }

  const montantPieces = items.reduce(
    (somme, item) => somme + item.quantite * item.prixUnitaire,
    0
  );
  const totalHeures = items.reduce((somme, item) => somme + item.heuresMainOeuvre, 0);
  const montantMainOeuvre = Math.round(totalHeures * tauxHoraire);
  const montantTotal = montantPieces + montantMainOeuvre;

  let picklist;
  for (let essai = 0; essai < 5; essai += 1) {
    const numeroPicklist = await generateNumeroPicklist();
    try {
      picklist = await db.picklist.create({
        data: {
          numeroPicklist,
          ordreReparationId: data.ordreReparationId,
          mecanicienNom: data.mecanicienNom.trim(),
          tauxHoraire,
          montantPieces,
          montantMainOeuvre,
          montantTotal,
          items: { create: items },
        },
        include: { items: { include: { piece: true, tache: true } } },
      });
      break;
    } catch (erreur) {
      if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
        continue;
      }
      console.error("Création de la picklist impossible:", erreur);
      return { error: "Création impossible (erreur base de données)" };
    }
  }
  if (!picklist) return { error: "Création impossible : numéro déjà utilisé, réessayez" };

  // Une facture déjà émise sur ce dossier doit refléter la nouvelle picklist.
  try {
    await synchroniserFacture(data.ordreReparationId);
  } catch (erreur) {
    console.error("Recalcul de la facture après picklist impossible:", erreur);
  }

  revalidatePath("/picklists");
  revalidatePath("/factures");
  revalidatePath("/mes-factures");
  revalidatePath(`/ordres/${data.ordreReparationId}`);

  await createNotificationForAllStaff(
    "Nouveau picklist créé",
    `Picklist ${picklist.numeroPicklist} — ${items.length} pièce(s), ${montantTotal.toLocaleString("fr-FR")} FCFA`,
    `/picklists`,
    acces.userId
  );

  return {
    data: {
      ...picklist,
      items: picklist.items.map((item) => ({
        ...item,
        heuresMainOeuvre: Number(item.heuresMainOeuvre),
        tache: item.tache
          ? { ...item.tache, heuresStd: item.tache.heuresStd != null ? Number(item.tache.heuresStd) : null }
          : null,
      })),
    },
  };
}

export async function approvePicklist(picklistId: string, signature: string) {
  const acces = await exigerRole(["ADMIN"], "picklist.approuver");
  if (!acces.ok) return { error: acces.error };
  if (!signatureValide(signature)) return { error: "Signature de l'admin requise" };

  const miseAJour = await db.picklist.updateMany({
    where: { id: picklistId, statut: StatutPicklist.EN_ATTENTE },
    data: { statut: StatutPicklist.APPROUVE_ADMIN, signatureAdmin: signature },
  });
  if (miseAJour.count === 0) {
    return { error: "La picklist doit être en attente pour être approuvée" };
  }

  const picklist = await db.picklist.findUnique({ where: { id: picklistId } });
  revalidatePath("/picklists");
  revalidatePath("/controleur");

  if (picklist) {
    await createNotificationForRole(
      "CONTROLEUR",
      "Picklist approuvé",
      `Picklist ${picklist.numeroPicklist} approuvé par l'admin — prêt pour signature`,
      `/picklists`
    );
  }

  return { data: picklist };
}

export async function signPicklist(picklistId: string, signature: string) {
  const acces = await exigerRole(["CONTROLEUR", "ADMIN"], "picklist.signer");
  if (!acces.ok) return { error: acces.error };
  if (!signatureValide(signature)) return { error: "Signature du contrôleur requise" };

  const miseAJour = await db.picklist.updateMany({
    where: { id: picklistId, statut: StatutPicklist.APPROUVE_ADMIN },
    data: { signatureControleur: signature, statut: StatutPicklist.SIGNE },
  });
  if (miseAJour.count === 0) {
    return { error: "La picklist doit être approuvée par l'admin d'abord" };
  }

  const picklist = await db.picklist.findUnique({ where: { id: picklistId } });
  revalidatePath("/picklists");

  if (picklist) {
    await createNotificationForRole(
      "MAGASINIER",
      "Picklist signé",
      `Picklist ${picklist.numeroPicklist} signé — prêt pour livraison`,
      `/picklists`
    );
  }

  return { data: picklist };
}

/**
 * Livraison des pièces par le magasin : la picklist doit être signée ET payée.
 * Le verrou est posé par une mise à jour conditionnelle du statut ; la sortie de
 * stock est contrôlée pièce par pièce (stock suffisant) et tout est transactionnel.
 */
export async function deliverPicklist(picklistId: string) {
  const acces = await exigerRole(["ADMIN", "MAGASINIER"], "picklist.livrer");
  if (!acces.ok) return { error: acces.error };

  const picklist = await db.picklist.findUnique({
    where: { id: picklistId },
    include: { items: true },
  });
  if (!picklist) return { error: "Picklist non trouvée" };
  if (picklist.statut !== StatutPicklist.SIGNE) return { error: "Picklist non signée" };
  if (picklist.paiementStatut !== StatutPaiementPicklist.PAYE) {
    return { error: "Picklist non payée" };
  }

  try {
    await db.$transaction(async (tx) => {
      const verrou = await tx.picklist.updateMany({
        where: {
          id: picklistId,
          statut: StatutPicklist.SIGNE,
          paiementStatut: StatutPaiementPicklist.PAYE,
        },
        data: { statut: StatutPicklist.DELIVRE },
      });
      if (verrou.count === 0) {
        throw new Error("Picklist déjà livrée ou statut modifié");
      }

      for (const item of picklist.items) {
        const sortie = await tx.piece.updateMany({
          where: { id: item.pieceId, quantiteEnStock: { gte: item.quantite } },
          data: { quantiteEnStock: { decrement: item.quantite } },
        });
        if (sortie.count === 0) {
          throw new Error(`Stock insuffisant pour une pièce de la picklist`);
        }

        await tx.mouvementStock.create({
          data: {
            pieceId: item.pieceId,
            type: "SORTIE",
            quantite: item.quantite,
            picklistId: picklist.id,
            motif: `Picklist ${picklist.numeroPicklist}`,
            statutValidation: "VALIDE",
            valideParId: acces.userId,
            dateValidation: new Date(),
            effectueParId: acces.userId,
          },
        });
      }
    });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "Livraison impossible";
    console.error("Livraison de picklist impossible:", message);
    return { error: message };
  }

  revalidatePath("/picklists");
  revalidatePath("/magasin");
  revalidatePath("/magasin/mouvements");
  return { data: { success: true } };
}

export async function getPicklists(statut?: StatutPicklist) {
  const acces = await exigerPage("/picklists");
  if (!acces.ok) return [];

  return db.picklist.findMany({
    where: statut ? { statut } : undefined,
    include: {
      ordreReparation: { select: { numeroOR: true } },
      items: { include: { piece: true, tache: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
