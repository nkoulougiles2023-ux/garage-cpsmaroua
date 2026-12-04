"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Role, StatutBonCommande } from "@prisma/client";
import { exigerPage, exigerRole } from "./guard";

const GESTION: Role[] = [Role.ADMIN, Role.RECEPTIONNISTE, Role.CONTROLEUR];
const TAILLE_MAX = 6 * 1024 * 1024; // 6 Mo
const TYPES_ACCEPTES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export type BonCommandeAvecRelations = Awaited<ReturnType<typeof getBonsCommande>>[number];

export async function getBonsCommande() {
  const acces = await exigerPage("/bons-commande");
  if (!acces.ok) return [];

  return db.bonCommande.findMany({
    include: {
      client: { select: { id: true, nom: true, prenom: true, telephone: true } },
      ordreReparation: { select: { id: true, numeroOR: true, statut: true } },
      createdBy: { select: { prenom: true, nom: true } },
    },
    orderBy: [{ statut: "asc" }, { dateEcheance: "asc" }, { createdAt: "desc" }],
  });
}

export async function getOrdresPourBonClient(clientId: string) {
  const acces = await exigerPage("/bons-commande");
  if (!acces.ok) return [];
  if (!clientId) return [];

  return db.ordreReparation.findMany({
    where: { vehicle: { clientId }, statut: { not: "CLOTURE" } },
    select: { id: true, numeroOR: true, vehicle: { select: { marque: true, modele: true, matricule: true } } },
    orderBy: { dateEntree: "desc" },
    take: 50,
  });
}

/**
 * Enregistre un bon de commande (société / client) avec son scan.
 * Le fichier (PDF ou photo) est stocké en base et servi par une route protégée.
 */
export async function createBonCommande(donnees: FormData) {
  const acces = await exigerRole(GESTION, "boncommande.creer");
  if (!acces.ok) return { error: acces.error };

  const numero = String(donnees.get("numero") ?? "").trim();
  const clientId = String(donnees.get("clientId") ?? "");
  const montantBrut = String(donnees.get("montant") ?? "").trim();
  const echeanceBrute = String(donnees.get("dateEcheance") ?? "").trim();
  const ordreIdBrut = String(donnees.get("ordreReparationId") ?? "").trim();
  const notes = String(donnees.get("notes") ?? "").trim();
  const fichier = donnees.get("fichier");

  if (numero.length < 2 || numero.length > 80) {
    return { error: "Numéro de bon de commande invalide (2 à 80 caractères)." };
  }
  if (!clientId) return { error: "Sélectionnez le client / la société." };

  const client = await db.client.findUnique({ where: { id: clientId }, select: { id: true } });
  if (!client) return { error: "Client introuvable." };

  let montant: number | null = null;
  if (montantBrut) {
    const valeur = Number(montantBrut);
    if (!Number.isInteger(valeur) || valeur < 0) {
      return { error: "Montant invalide (entier FCFA attendu)." };
    }
    montant = valeur;
  }

  let dateEcheance: Date | null = null;
  if (echeanceBrute) {
    const date = new Date(echeanceBrute);
    if (Number.isNaN(date.getTime())) return { error: "Date d'échéance invalide." };
    dateEcheance = date;
  }

  let ordreReparationId: string | null = null;
  if (ordreIdBrut) {
    const ordre = await db.ordreReparation.findUnique({
      where: { id: ordreIdBrut },
      select: { id: true, vehicle: { select: { clientId: true } } },
    });
    if (!ordre || ordre.vehicle.clientId !== clientId) {
      return { error: "Le dossier choisi n'appartient pas à ce client." };
    }
    ordreReparationId = ordre.id;
  }

  let fichierNom: string | null = null;
  let fichierType: string | null = null;
  let fichierTaille: number | null = null;
  let fichierData: Uint8Array<ArrayBuffer> | null = null;

  if (fichier instanceof File && fichier.size > 0) {
    if (fichier.size > TAILLE_MAX) {
      return { error: "Fichier trop volumineux (6 Mo maximum)." };
    }
    if (!TYPES_ACCEPTES.includes(fichier.type)) {
      return { error: "Format accepté : PDF, JPG, PNG ou WEBP." };
    }
    fichierNom = fichier.name.slice(0, 160);
    fichierType = fichier.type;
    fichierTaille = fichier.size;
    fichierData = new Uint8Array(await fichier.arrayBuffer()) as unknown as Uint8Array<ArrayBuffer>;
  }

  try {
    const bon = await db.bonCommande.create({
      data: {
        numero,
        clientId,
        ordreReparationId,
        montant,
        dateEcheance,
        notes: notes || null,
        fichierNom,
        fichierType,
        fichierTaille,
        fichierData,
        createdById: acces.userId,
      },
    });
    revalidatePath("/bons-commande");
    revalidatePath("/dashboard");
    return { data: { id: bon.id } };
  } catch (erreur) {
    console.error("Création du bon de commande impossible:", erreur);
    return { error: "Enregistrement impossible (erreur base de données)." };
  }
}

const TRANSITIONS: Record<StatutBonCommande, StatutBonCommande[]> = {
  RECU: ["EN_COURS", "TERMINE", "REGLE", "ANNULE"],
  EN_COURS: ["TERMINE", "REGLE", "ANNULE"],
  TERMINE: ["REGLE", "ANNULE"],
  REGLE: [],
  ANNULE: [],
};

export async function updateStatutBonCommande(id: string, statut: StatutBonCommande) {
  const acces = await exigerRole(GESTION);
  if (!acces.ok) return { error: acces.error };

  const bon = await db.bonCommande.findUnique({
    where: { id },
    select: { id: true, statut: true, montant: true },
  });
  if (!bon) return { error: "Bon de commande introuvable." };
  if (!TRANSITIONS[bon.statut].includes(statut)) {
    return { error: `Passage de « ${bon.statut} » à « ${statut} » impossible.` };
  }
  if (statut === "ANNULE" && acces.role !== "ADMIN" && acces.role !== "CONTROLEUR") {
    return { error: "Seul l'admin ou le contrôleur peut annuler un bon de commande." };
  }

  try {
    await db.bonCommande.update({
      where: { id },
      data: {
        statut,
        ...(statut === "REGLE"
          ? { dateReglement: new Date(), montantRegle: bon.montant ?? 0 }
          : {}),
      },
    });
    revalidatePath("/bons-commande");
    revalidatePath("/dashboard");
    return { data: { success: true } };
  } catch (erreur) {
    console.error("Mise à jour du bon de commande impossible:", erreur);
    return { error: "Mise à jour impossible (erreur base de données)." };
  }
}

/** Enregistre une relance téléphonique du client sur le bon. */
export async function relancerBonCommande(id: string) {
  const acces = await exigerRole(GESTION);
  if (!acces.ok) return { error: acces.error };

  const bon = await db.bonCommande.findUnique({ where: { id }, select: { statut: true } });
  if (!bon) return { error: "Bon de commande introuvable." };
  if (bon.statut === "REGLE" || bon.statut === "ANNULE") {
    return { error: "Ce bon est déjà clôturé." };
  }

  await db.bonCommande.update({ where: { id }, data: { dernierRelance: new Date() } });
  revalidatePath("/bons-commande");
  return { data: { success: true } };
}

export async function supprimerBonCommande(id: string) {
  const acces = await exigerRole([Role.ADMIN]);
  if (!acces.ok) return { error: acces.error };

  try {
    await db.bonCommande.delete({ where: { id } });
    revalidatePath("/bons-commande");
    return { data: { success: true } };
  } catch (erreur) {
    console.error("Suppression du bon de commande impossible:", erreur);
    return { error: "Suppression impossible." };
  }
}

/** Lit le scan d'un bon (utilisé par la route protégée). */
export async function lireFichierBonCommande(id: string) {
  const acces = await exigerRole(GESTION);
  if (!acces.ok) return null;

  return db.bonCommande.findUnique({
    where: { id },
    select: { fichierData: true, fichierNom: true, fichierType: true },
  });
}
