"use server";

import { db } from "@/lib/db";
import { generateNumeroPicklist } from "@/lib/utils/numbering";
import { StatutPicklist, StatutPaiementPicklist } from "@prisma/client";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createNotificationForAllStaff, createNotificationForRole } from "./notifications";

export async function createPicklist(data: {
  ordreReparationId: string;
  mecanicienNom: string;
  tauxHoraire: number;
  items: {
    pieceId: string;
    quantite: number;
    prixUnitaire: number;
    tacheId?: string | null;
    heuresMainOeuvre?: number;
  }[];
}) {
  const session = await auth();
  if (!session?.user) return { error: "Non autorisé" };
  const role = (session.user as any).role as string;
  if (role !== "CONTROLEUR" && role !== "ADMIN") {
    return { error: "Seul le contrôleur peut créer un picklist" };
  }

  if (!Number.isFinite(data.tauxHoraire) || data.tauxHoraire <= 0) {
    return { error: "Taux horaire invalide" };
  }

  const numeroPicklist = await generateNumeroPicklist();

  const montantPieces = data.items.reduce(
    (sum, item) => sum + item.quantite * item.prixUnitaire,
    0
  );
  const totalHeures = data.items.reduce(
    (sum, item) => sum + (item.heuresMainOeuvre ?? 0),
    0
  );
  const montantMainOeuvre = Math.round(totalHeures * data.tauxHoraire);
  const montantTotal = montantPieces + montantMainOeuvre;

  const picklist = await db.picklist.create({
    data: {
      numeroPicklist,
      ordreReparationId: data.ordreReparationId,
      mecanicienNom: data.mecanicienNom,
      tauxHoraire: data.tauxHoraire,
      montantPieces,
      montantMainOeuvre,
      montantTotal,
      items: {
        create: data.items.map((item) => ({
          pieceId: item.pieceId,
          quantite: item.quantite,
          prixUnitaire: item.prixUnitaire,
          tacheId: item.tacheId ?? null,
          heuresMainOeuvre: item.heuresMainOeuvre ?? 0,
        })),
      },
    },
    include: { items: { include: { piece: true, tache: true } } },
  });

  revalidatePath("/picklists");
  revalidatePath(`/ordres/${data.ordreReparationId}`);

  // Notify all staff about new picklist
  await createNotificationForAllStaff(
    "Nouveau picklist créé",
    `Picklist ${numeroPicklist} — ${data.items.length} pièce(s), ${montantTotal.toLocaleString("fr-FR")} FCFA`,
    `/picklists`,
    session.user.id!
  );

  // Convert Decimal fields to plain numbers for Client Component serialization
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
  const session = await auth();
  if (!session?.user) return { error: "Non autorisé" };
  const role = (session.user as any).role as string;
  if (role !== "ADMIN") return { error: "Seul l'admin peut approuver" };

  const existing = await db.picklist.findUnique({ where: { id: picklistId } });
  if (!existing || existing.statut !== StatutPicklist.EN_ATTENTE) {
    return { error: "La picklist doit être en attente pour être approuvée" };
  }

  const picklist = await db.picklist.update({
    where: { id: picklistId },
    data: { statut: StatutPicklist.APPROUVE_ADMIN, signatureAdmin: signature },
  });
  revalidatePath("/picklists");
  revalidatePath("/controleur");

  // Notify controleur that picklist is approved
  await createNotificationForRole(
    "CONTROLEUR",
    "Picklist approuvé",
    `Picklist ${existing.numeroPicklist} approuvé par l'admin — prêt pour signature`,
    `/picklists`
  );

  return { data: picklist };
}

export async function signPicklist(picklistId: string, signature: string) {
  const existing = await db.picklist.findUnique({ where: { id: picklistId } });
  if (!existing || existing.statut !== StatutPicklist.APPROUVE_ADMIN) {
    return { error: "La picklist doit être approuvée par l'admin d'abord" };
  }

  const picklist = await db.picklist.update({
    where: { id: picklistId },
    data: { signatureControleur: signature, statut: StatutPicklist.SIGNE },
  });
  revalidatePath("/picklists");

  // Notify magasinier that picklist is signed and ready
  await createNotificationForRole(
    "MAGASINIER",
    "Picklist signé",
    `Picklist ${existing.numeroPicklist} signé — prêt pour livraison`,
    `/picklists`
  );

  return { data: picklist };
}

export async function deliverPicklist(picklistId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Non autorisé" };
  const userId = (session.user as any).id as string;

  const picklist = await db.picklist.findUnique({
    where: { id: picklistId },
    include: { items: true },
  });

  if (!picklist) return { error: "Picklist non trouvée" };
  if (picklist.statut !== StatutPicklist.SIGNE) return { error: "Picklist non signée" };
  if (picklist.paiementStatut !== StatutPaiementPicklist.PAYE) return { error: "Picklist non payée" };

  await db.$transaction(async (tx) => {
    for (const item of picklist.items) {
      await tx.piece.update({
        where: { id: item.pieceId },
        data: { quantiteEnStock: { decrement: item.quantite } },
      });

      await tx.mouvementStock.create({
        data: {
          pieceId: item.pieceId,
          type: "SORTIE",
          quantite: item.quantite,
          picklistId: picklist.id,
          motif: `Picklist ${picklist.numeroPicklist}`,
          statutValidation: "VALIDE",
          effectueParId: userId,
        },
      });
    }

    await tx.picklist.update({
      where: { id: picklistId },
      data: { statut: StatutPicklist.DELIVRE },
    });
  });

  revalidatePath("/picklists");
  revalidatePath("/magasin");
  return { data: { success: true } };
}

export async function getPicklists(statut?: StatutPicklist) {
  return db.picklist.findMany({
    where: statut ? { statut } : undefined,
    include: {
      ordreReparation: { select: { numeroOR: true } },
      items: { include: { piece: true, tache: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
