"use server";

import { db } from "@/lib/db";
import { PERSONNEL, exigerRole } from "./guard";

export interface TacheOption {
  id: string;
  description: string;
  categorie: string;
  heuresStd: number | null;
}

/** Recherche dans le catalogue des tâches (réservée au personnel). */
export async function searchTaches(query: string, limit = 20): Promise<TacheOption[]> {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  const borne = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const trimmed = query.trim();

  const taches = await db.tacheCatalogue.findMany({
    where: trimmed
      ? {
          OR: [
            { description: { contains: trimmed, mode: "insensitive" } },
            { categorie: { contains: trimmed, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: [{ categorie: "asc" }, { description: "asc" }],
    take: borne,
  });

  return taches.map((t) => ({
    id: t.id,
    description: t.description,
    categorie: t.categorie,
    heuresStd: t.heuresStd !== null ? Number(t.heuresStd) : null,
  }));
}
