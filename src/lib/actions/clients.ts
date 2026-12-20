"use server";

import { db } from "@/lib/db";
import { clientModificationSchema, clientSchema } from "@/lib/validators/client";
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

/**
 * Met à jour la fiche d’un client existant (identité, téléphone, e-mail, adresse).
 * Les instantanés des fiches d’enregistrement et d’expertise du client sont
 * synchronisés pour que les documents imprimés restent à jour.
 */
export async function modifierClient(clientId: string, data: unknown) {
  const acces = await exigerRole(
    ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"],
    "client.modifier",
  );
  if (!acces.ok) return { error: acces.error };

  const parsed = clientModificationSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const valeurs = {
    nom: parsed.data.nom,
    prenom: parsed.data.prenom ?? "",
    telephone: parsed.data.telephone,
    email: parsed.data.email || null,
    adresse: parsed.data.adresse || null,
  };

  try {
    const existant = await db.client.findUnique({ where: { id: clientId } });
    if (!existant) return { error: "Client introuvable." };

    if (valeurs.telephone !== existant.telephone) {
      const conflit = await db.client.findFirst({
        where: { telephone: valeurs.telephone, id: { not: clientId } },
        select: { id: true },
      });
      if (conflit) {
        return {
          error: {
            telephone: ["Ce numéro de téléphone est déjà utilisé par un autre client."],
          },
        };
      }
    }

    const client = await db.$transaction(async (tx) => {
      const maj = await tx.client.update({
        where: { id: clientId },
        data: valeurs,
      });

      const ordres = await tx.ordreReparation.findMany({
        where: { vehicle: { clientId } },
        select: { id: true },
      });
      if (ordres.length > 0) {
        const ordreIds = ordres.map((o) => o.id);
        await tx.ficheEnregistrement.updateMany({
          where: { ordreReparationId: { in: ordreIds } },
          data: {
            clientNom: valeurs.nom,
            clientTelephone: valeurs.telephone,
            clientEmail: valeurs.email,
            clientAdresse: valeurs.adresse,
          },
        });
        await tx.ficheExpertise.updateMany({
          where: { ordreReparationId: { in: ordreIds } },
          data: { clientNom: valeurs.nom },
        });
      }
      return maj;
    });

    revalidatePath("/reception/dashboard");
    revalidatePath("/controleur");
    revalidatePath("/clients");
    revalidatePath(`/clients/${clientId}`);
    revalidatePath("/dossiers");
    revalidatePath("/dashboard");
    revalidatePath("/ordres");
    return { data: { id: client.id, nom: client.nom } };
  } catch (erreur) {
    console.error("Mise à jour du client impossible:", erreur);
    return { error: "Mise à jour impossible (base de données)." };
  }
}
