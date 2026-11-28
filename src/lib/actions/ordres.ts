"use server";

import { db } from "@/lib/db";
import { ordreSchema } from "@/lib/validators/ordre";
import { generateNumeroOR } from "@/lib/utils/numbering";
import { revalidatePath } from "next/cache";
import { Prisma, StatutOR, StatutPanne } from "@prisma/client";
import { createNotificationForAllStaff } from "./notifications";
import { PERSONNEL, exigerRole, signatureValide } from "./guard";

export async function createOrdreReparation(data: unknown) {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  const session = { user: { id: acces.userId } };

  const parsed = ordreSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  let ordre;
  for (let essai = 0; essai < 5; essai += 1) {
    const numeroOR = await generateNumeroOR();
    try {
      ordre = await db.ordreReparation.create({
        data: {
          numeroOR,
          vehicleId: parsed.data.vehicleId,
          chauffeurNom: parsed.data.chauffeurNom,
          chauffeurTel: parsed.data.chauffeurTel,
          serviceDorigine: parsed.data.serviceDorigine || null,
          kilometrage: parsed.data.kilometrage,
          niveauCarburant: parsed.data.niveauCarburant,
          niveauUsurePneus: parsed.data.niveauUsurePneus,
          lotDeBord: parsed.data.lotDeBord || null,
          prochaineVidange: parsed.data.prochaineVidange || null,
          createdById: session.user.id!,
          pannes: {
            create: parsed.data.pannes.map((p) => ({
              description: p.description,
              statut: StatutPanne.SIGNALE,
            })),
          },
        },
        include: { pannes: true, vehicle: { include: { client: true } } },
      });
      break;
    } catch (erreur) {
      if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
        continue; // collision de numéro : on réessaie
      }
      console.error("Création de l'OR impossible:", erreur);
      return { error: "Création impossible (erreur base de données)" };
    }
  }
  if (!ordre) return { error: "Création impossible : numéro déjà utilisé, réessayez" };

  revalidatePath("/ordres");
  revalidatePath("/dashboard");

  // Notify all staff about new OR
  await createNotificationForAllStaff(
    "Nouvel OR créé",
    `Ordre de réparation ${ordre.numeroOR} — ${ordre.vehicle.matricule} (${ordre.vehicle.client.nom})`,
    `/ordres/${ordre.id}`,
    session.user.id!
  );

  return { data: ordre };
}

export async function getOrdres(statut?: StatutOR | StatutOR[]) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return [];

  const where = statut
    ? { statut: Array.isArray(statut) ? { in: statut } : statut }
    : undefined;
  return db.ordreReparation.findMany({
    where,
    include: {
      vehicle: { include: { client: true } },
      pannes: true,
      _count: { select: { picklists: true, interventions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrdreById(id: string) {
  const acces = await exigerRole(PERSONNEL);
  if (!acces.ok) return null;

  const ordre = await db.ordreReparation.findUnique({
    where: { id },
    include: {
      vehicle: { include: { client: true } },
      pannes: true,
      interventions: true,
      picklists: { include: { items: { include: { piece: true } } } },
      paiements: true,
      facture: true,
      ficheCloture: true,
      createdBy: { select: { nom: true, prenom: true } },
    },
  });
  if (!ordre) return null;

  // Convert Decimal fields to plain numbers for Client Component serialization
  return {
    ...ordre,
    interventions: ordre.interventions.map((int) => ({
      ...int,
      heuresTravail: Number(int.heuresTravail),
    })),
  };
}

export async function signORChauffeur(ordreId: string, signature: string) {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  if (!signatureValide(signature)) return { error: "Signature du chauffeur requise" };

  const miseAJour = await db.ordreReparation.updateMany({
    where: { id: ordreId, signatureChauffeur: null },
    data: { signatureChauffeur: signature },
  });
  if (miseAJour.count === 0) return { error: "Cet OR est déjà signé par le chauffeur" };

  revalidatePath(`/ordres/${ordreId}`);
  return { data: { success: true } };
}

/**
 * Démarre l'intervention (EN_ATTENTE → EN_COURS). La clôture passe par
 * createFicheCloture() qui exige EN_COURS et signe la fiche.
 */
export async function updateOrdreStatut(ordreId: string, statut: StatutOR) {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  if (statut !== StatutOR.EN_COURS) {
    return { error: "Transition non autorisée par cette action" };
  }

  const miseAJour = await db.ordreReparation.updateMany({
    where: { id: ordreId, statut: StatutOR.EN_ATTENTE },
    data: { statut: StatutOR.EN_COURS },
  });
  if (miseAJour.count === 0) {
    return { error: "Seul un OR en attente peut être démarré" };
  }

  revalidatePath(`/ordres/${ordreId}`);
  revalidatePath("/ordres");
  revalidatePath("/dashboard");
  return { data: { success: true } };
}
