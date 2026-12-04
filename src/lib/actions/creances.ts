"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Role, StatutCreance } from "@prisma/client";
import { exigerPage, exigerRole } from "./guard";

const RECOUVREMENT: Role[] = [Role.ADMIN, Role.CONTROLEUR];
const MAX_ECHEANCES = 6;

export type EcheanceAvecEtat = {
  id: string;
  ordre: number;
  dateEcheance: Date;
  montant: number;
  montantRegle: number;
  statut: "PAYEE" | "PARTIELLE" | "A_PAYER";
  enRetard: boolean;
};

/**
 * Autorise la sortie d'un véhicule avec un solde impayé (« créance client »).
 * Un échéancier de paiement doit couvrir exactement le reste à payer.
 */
export async function autoriserSortieAvecSolde(
  factureId: string,
  donnees: {
    motif?: string;
    notes?: string;
    echeances: { dateEcheance: string; montant: number }[];
  }
) {
  const acces = await exigerRole(RECOUVREMENT, "recouvrement.gerer");
  if (!acces.ok) return { error: acces.error };

  const facture = await db.facture.findUnique({
    where: { id: factureId },
    include: {
      ordreReparation: { select: { id: true } },
      client: { select: { id: true } },
      creance: { select: { id: true } },
    },
  });
  if (!facture) return { error: "Facture introuvable." };
  if (facture.statut === "PROFORMA") {
    return { error: "Une facture proforma ne peut pas être réglée en plusieurs fois." };
  }
  if (facture.creance) return { error: "Une autorisation de sortie existe déjà pour cette facture." };
  if (facture.montantRestant <= 0) {
    return { error: "Cette facture est entièrement payée : aucune autorisation nécessaire." };
  }

  const liste = Array.isArray(donnees?.echeances) ? donnees.echeances : [];
  if (liste.length < 1 || liste.length > MAX_ECHEANCES) {
    return { error: `Prévoir entre 1 et ${MAX_ECHEANCES} échéances de paiement.` };
  }

  const echeances = liste.map((e, index) => {
    const montant = Math.round(Number(e.montant));
    const date = new Date(e.dateEcheance);
    return { montant, date, ordre: index + 1 };
  });

  if (echeances.some((e) => !Number.isInteger(e.montant) || e.montant <= 0)) {
    return { error: "Chaque échéance doit avoir un montant entier FCFA strictement positif." };
  }
  if (echeances.some((e) => Number.isNaN(e.date.getTime()))) {
    return { error: "Date d'échéance invalide." };
  }

  const total = echeances.reduce((somme, e) => somme + e.montant, 0);
  if (total !== facture.montantRestant) {
    return {
      error: `Le total de l'échéancier (${total.toLocaleString("fr-FR")} FCFA) doit être égal au reste à payer (${facture.montantRestant.toLocaleString("fr-FR")} FCFA).`,
    };
  }

  try {
    const creance = await db.creance.create({
      data: {
        factureId,
        ordreReparationId: facture.ordreReparation.id,
        clientId: facture.client.id,
        montantInitial: facture.montantRestant,
        montantPayeSortie: facture.montantPaye,
        motif: String(donnees.motif ?? "").trim().slice(0, 300) || null,
        notes: String(donnees.notes ?? "").trim().slice(0, 1200) || null,
        autoriseParId: acces.userId,
        statut: StatutCreance.EN_COURS,
        echeances: {
          create: echeances.map((e) => ({ dateEcheance: e.date, montant: e.montant, ordre: e.ordre })),
        },
      },
    });
    revalidatePath("/creances");
    revalidatePath("/factures");
    revalidatePath(`/ordres/${facture.ordreReparation.id}`);
    return { data: { id: creance.id } };
  } catch (erreur) {
    console.error("Création de la créance impossible:", erreur);
    return { error: "Autorisation impossible (erreur base de données)." };
  }
}

export type CreanceAvecDetail = Awaited<ReturnType<typeof getCreances>>[number];

/** Situation complète des créances (recouvrement) avec échéancier et relances. */
export async function getCreances() {
  const acces = await exigerPage("/creances");
  if (!acces.ok) return [];

  const creances = await db.creance.findMany({
    include: {
      facture: {
        select: {
          id: true,
          numeroFacture: true,
          montantTotal: true,
          montantPaye: true,
          montantRestant: true,
          statut: true,
        },
      },
      ordreReparation: {
        select: {
          id: true,
          numeroOR: true,
          dateSortie: true,
          vehicle: { select: { marque: true, modele: true, matricule: true } },
        },
      },
      client: { select: { id: true, nom: true, prenom: true, telephone: true } },
      autorisePar: { select: { prenom: true, nom: true } },
      echeances: { orderBy: { ordre: "asc" } },
    },
    orderBy: [{ statut: "asc" }, { createdAt: "desc" }],
  });

  const aujourdHui = new Date();
  aujourdHui.setHours(0, 0, 0, 0);

  return creances.map((creance) => {
    const regleDepuisSortie = Math.max(0, creance.facture.montantPaye - creance.montantPayeSortie);
    let resteARepartir = regleDepuisSortie;
    const echeances: EcheanceAvecEtat[] = creance.echeances.map((e) => {
      const regle = Math.min(e.montant, resteARepartir);
      resteARepartir -= regle;
      const statut = regle >= e.montant ? "PAYEE" : regle > 0 ? "PARTIELLE" : "A_PAYER";
      const jour = new Date(e.dateEcheance);
      jour.setHours(0, 0, 0, 0);
      return {
        id: e.id,
        ordre: e.ordre,
        dateEcheance: e.dateEcheance,
        montant: e.montant,
        montantRegle: regle,
        statut,
        enRetard: statut !== "PAYEE" && jour.getTime() < aujourdHui.getTime(),
      };
    });

    const solde = Math.max(0, creance.facture.montantRestant);
    const prochaine =
      echeances.find((e) => e.statut !== "PAYEE") ?? null;
    const enRetard = echeances.some((e) => e.enRetard);

    return {
      id: creance.id,
      statut: solde <= 0 ? StatutCreance.SOLDEE : creance.statut,
      montantInitial: creance.montantInitial,
      solde,
      montantPayeSortie: creance.montantPayeSortie,
      motif: creance.motif,
      notes: creance.notes,
      dateSortie: creance.dateSortie,
      dernierRelance: creance.dernierRelance,
      autorisePar: creance.autorisePar,
      client: creance.client,
      facture: creance.facture,
      ordreReparation: creance.ordreReparation,
      echeances,
      prochaineEcheance: prochaine,
      enRetard,
    };
  });
}

export async function getCreancesClient(clientId: string) {
  const creances = await getCreances();
  return creances.filter((c) => c.client.id === clientId);
}

/** Enregistre une relance de recouvrement (téléphone, courrier…). */
export async function relancerCreance(creanceId: string) {
  const acces = await exigerRole(RECOUVREMENT, "recouvrement.gerer");
  if (!acces.ok) return { error: acces.error };

  const creance = await db.creance.findUnique({
    where: { id: creanceId },
    include: { facture: { select: { montantRestant: true } } },
  });
  if (!creance) return { error: "Créance introuvable." };
  if (creance.facture.montantRestant <= 0) {
    return { error: "Cette facture est soldée." };
  }

  await db.creance.update({
    where: { id: creanceId },
    data: { dernierRelance: new Date(), statut: StatutCreance.EN_COURS },
  });
  revalidatePath("/creances");
  return { data: { success: true } };
}

/** Petite aide pour la page Factures : la créance éventuelle d'une facture. */
export async function getCreanceDeFacture(factureId: string) {
  const acces = await exigerRole(RECOUVREMENT, "recouvrement.gerer");
  if (!acces.ok) return null;
  return db.creance.findUnique({
    where: { factureId },
    select: { id: true, statut: true, montantInitial: true },
  });
}
