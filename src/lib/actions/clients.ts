"use server";

import { db } from "@/lib/db";
import { clientSchema } from "@/lib/validators/client";
import { revalidatePath } from "next/cache";
import { PERSONNEL, exigerRole } from "./guard";
import { appliquerProfilAutomatique } from "@/lib/facturation";

export async function createClient(data: unknown) {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };

  const parsed = clientSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const existing = await db.client.findUnique({
    where: { telephone: parsed.data.telephone },
  });
  if (existing) {
    return { error: { telephone: ["Ce numéro de téléphone existe déjà"] } };
  }

  const client = await db.client.create({
    data: {
      nom: parsed.data.nom,
      prenom: parsed.data.prenom,
      telephone: parsed.data.telephone,
      email: parsed.data.email || null,
      adresse: parsed.data.adresse || null,
    },
  });

  // Applique automatiquement le modèle d'une société connue (OLAM, CFAO…).
  await appliquerProfilAutomatique(client.id);
  revalidatePath("/ordres");
  return { data: client };
}

export async function getClients(search?: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  return db.client.findMany({
    where: search
      ? {
          OR: [
            { nom: { contains: search, mode: "insensitive" } },
            { prenom: { contains: search, mode: "insensitive" } },
            { telephone: { contains: search } },
          ],
        }
      : undefined,
    include: { vehicles: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClientById(id: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return null;

  return db.client.findUnique({
    where: { id },
    include: { vehicles: true },
  });
}
