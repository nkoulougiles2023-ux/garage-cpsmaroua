"use server";

import { db } from "@/lib/db";
import { pieceSchema } from "@/lib/validators/piece";
import { revalidatePath } from "next/cache";
import { PERSONNEL, exigerRole } from "./guard";

/**
 * Création d'une pièce : ADMIN/MAGASINIER. Le stock initial (s'il est fourni)
 * est enregistré comme mouvement ENTREE validé pour que le registre de stock
 * reste réconciliable avec la quantité affichée.
 */
export async function createPiece(data: unknown) {
  const acces = await exigerRole(["ADMIN", "MAGASINIER"]);
  if (!acces.ok) return { error: acces.error };

  const parsed = pieceSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };

  const existing = await db.piece.findUnique({ where: { codeBarre: parsed.data.codeBarre } });
  if (existing) return { error: { codeBarre: ["Ce code-barre existe déjà"] } };

  try {
    const piece = await db.$transaction(async (tx) => {
      const creee = await tx.piece.create({ data: parsed.data });
      if (creee.quantiteEnStock > 0) {
        await tx.mouvementStock.create({
          data: {
            pieceId: creee.id,
            type: "ENTREE",
            quantite: creee.quantiteEnStock,
            motif: "Stock initial (création de la pièce)",
            statutValidation: "VALIDE",
            valideParId: acces.userId,
            dateValidation: new Date(),
            effectueParId: acces.userId,
          },
        });
      }
      return creee;
    });
    revalidatePath("/magasin");
    return { data: piece };
  } catch (erreur) {
    console.error("Création de pièce impossible:", erreur);
    return { error: "Création impossible (erreur base de données)" };
  }
}

export async function getPieces(search?: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  return db.piece.findMany({
    where: search ? {
      OR: [
        { codeBarre: { contains: search, mode: "insensitive" } },
        { designation: { contains: search, mode: "insensitive" } },
        { categorie: { contains: search, mode: "insensitive" } },
      ],
    } : undefined,
    orderBy: { designation: "asc" },
  });
}

/**
 * Mise à jour d'une pièce (hors stock) : la quantité ne peut pas être modifiée
 * ici, tout mouvement de stock passe par une entrée validée.
 */
export async function updatePiece(id: string, data: unknown) {
  const acces = await exigerRole(["ADMIN", "MAGASINIER"]);
  if (!acces.ok) return { error: acces.error };

  const parsed = pieceSchema.partial().safeParse(data);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };

  const { quantiteEnStock: _ignore, ...champs } = parsed.data;
  if (Object.keys(champs).length === 0) {
    return { error: "Aucune modification valide (la quantité passe par le stock)" };
  }

  const piece = await db.piece.update({ where: { id }, data: champs });
  revalidatePath("/magasin");
  return { data: piece };
}

export async function getPieceByBarcode(codeBarre: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return null;
  return db.piece.findUnique({ where: { codeBarre } });
}

export async function getPiecesLowStock() {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  const pieces = await db.piece.findMany();
  return pieces.filter((p) => p.quantiteEnStock <= p.seuilAlerte);
}
