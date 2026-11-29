import { db } from "@/lib/db";
import { generateNumeroFacture } from "@/lib/utils/numbering";
import { Prisma, StatutPicklist } from "@prisma/client";

/**
 * Règles de facturation partagées par les factures, les paiements et les
 * situations de dossiers. Une seule source de vérité pour éviter que la
 * rubrique « Factures » et l'espace client divergent.
 */

/** Statuts de picklist qui comptent dans la facture (pièces remises ou prêtes). */
export const PICKLISTS_FACTUREES: StatutPicklist[] = ["SIGNE", "DELIVRE"];

type PicklistMontants = {
  statut: StatutPicklist;
  montantTotal: number;
  montantPieces: number;
  montantMainOeuvre: number;
};

type PaiementMontant = { montant: number };

export interface MontantsDossier {
  montantPieces: number;
  montantMainOeuvre: number;
  montantTotal: number;
  montantPaye: number;
  montantRestant: number;
}

/** Valeurs monétaires d'un dossier (FCFA entiers). */
export function calculerMontants(
  picklists: PicklistMontants[],
  paiements: PaiementMontant[]
): MontantsDossier {
  const facturables = picklists.filter((pk) => PICKLISTS_FACTUREES.includes(pk.statut));

  const montantPieces = facturables.reduce((somme, pk) => {
    // Anciennes picklists (avant découpage pièces/main-d'œuvre) : le total
    // représentait les pièces, la main-d'œuvre n'était pas suivie.
    const legacy =
      pk.montantPieces === 0 && pk.montantMainOeuvre === 0 && pk.montantTotal > 0;
    return somme + Math.round(legacy ? pk.montantTotal : pk.montantPieces);
  }, 0);

  const montantMainOeuvre = facturables.reduce(
    (somme, pk) => somme + Math.round(pk.montantMainOeuvre),
    0
  );

  const montantTotal = montantPieces + montantMainOeuvre;
  const montantPaye = paiements.reduce((somme, p) => somme + p.montant, 0);

  return {
    montantPieces,
    montantMainOeuvre,
    montantTotal,
    montantPaye,
    montantRestant: montantTotal - montantPaye,
  };
}

/**
 * Recalcule la facture existante d'un dossier. Ne crée rien : sans facture,
 * les montants restent consultables via les situations ci-dessous.
 */
export async function synchroniserFacture(ordreReparationId: string) {
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreReparationId },
    include: { picklists: true, paiements: true, facture: true },
  });
  if (!ordre?.facture) return null;

  const montants = calculerMontants(ordre.picklists, ordre.paiements);
  return db.facture.update({
    where: { id: ordre.facture.id },
    data: {
      montantPieces: montants.montantPieces,
      montantMainOeuvre: montants.montantMainOeuvre,
      montantTotal: montants.montantTotal,
      montantPaye: montants.montantPaye,
      montantRestant: montants.montantRestant,
      statut: montants.montantRestant <= 0 ? "PAYEE" : "EN_ATTENTE",
    },
  });
}

/**
 * Émet la facture d'un dossier (idempotent). Si elle existe déjà, elle est
 * recalculée avec les montants courants au lieu d'être renvoyée périmée.
 * Refuse un dossier sans montant facturable.
 */
export async function assurerFacture(ordreReparationId: string) {
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreReparationId },
    include: {
      vehicle: { include: { client: true } },
      picklists: true,
      paiements: true,
      facture: true,
    },
  });
  if (!ordre) return { error: "OR non trouvé" as const };

  const montants = calculerMontants(ordre.picklists, ordre.paiements);

  if (ordre.facture) {
    const facture = await synchroniserFacture(ordreReparationId);
    return { data: facture ?? ordre.facture, dejaExistante: true };
  }

  if (montants.montantTotal <= 0) {
    return {
      error:
        "Aucun montant à facturer pour l'instant : enregistrez d'abord les pièces et la main-d'œuvre du dossier (picklists).",
    };
  }

  try {
    const numeroFacture = await generateNumeroFacture();
    const facture = await db.facture.create({
      data: {
        numeroFacture,
        ordreReparationId,
        clientId: ordre.vehicle.client.id,
        montantPieces: montants.montantPieces,
        montantMainOeuvre: montants.montantMainOeuvre,
        montantTotal: montants.montantTotal,
        montantPaye: montants.montantPaye,
        montantRestant: montants.montantRestant,
        statut: montants.montantRestant <= 0 ? "PAYEE" : "EN_ATTENTE",
      },
    });
    return { data: facture };
  } catch (erreur) {
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
      const facture = await synchroniserFacture(ordreReparationId);
      if (facture) return { data: facture, dejaExistante: true };
    }
    console.error("Émission de la facture impossible:", erreur);
    return { error: "Facture non émise (erreur base de données)" as const };
  }
}

export type SituationDossier = {
  id: string;
  numeroOR: string;
  dateEntree: Date;
  statut: string;
  clientNom: string;
  clientPrenom: string;
  vehicule: string;
  matricule: string;
  montantPieces: number;
  montantMainOeuvre: number;
  montantTotal: number;
  montantPaye: number;
  montantRestant: number;
  nbPicklists: number;
  nbPaiements: number;
};

/** Dossiers ouverts (non clôturés) sans facture, avec au moins une activité. */
export async function getSituationsOuvertes(): Promise<SituationDossier[]> {
  const ordres = await db.ordreReparation.findMany({
    where: { facture: null, statut: { not: "CLOTURE" } },
    include: {
      vehicle: { include: { client: true } },
      picklists: true,
      paiements: true,
    },
    orderBy: { dateEntree: "desc" },
    take: 100,
  });

  return ordres
    .filter((o) => o.picklists.length > 0 || o.paiements.length > 0)
    .map((o) => {
      const montants = calculerMontants(o.picklists, o.paiements);
      return {
        id: o.id,
        numeroOR: o.numeroOR,
        dateEntree: o.dateEntree,
        statut: o.statut,
        clientNom: o.vehicle.client.nom,
        clientPrenom: o.vehicle.client.prenom,
        vehicule: `${o.vehicle.marque} ${o.vehicle.modele}`,
        matricule: o.vehicle.matricule,
        nbPicklists: o.picklists.length,
        nbPaiements: o.paiements.length,
        ...montants,
      };
    });
}

/** Dossiers ouverts d'un client (espace client, facturation en cours). */
export async function getSituationsClient(clientId: string): Promise<SituationDossier[]> {
  const situations = await getSituationsOuvertes();
  const ordres = await db.ordreReparation.findMany({
    where: {
      id: { in: situations.map((s) => s.id) },
      vehicle: { clientId },
    },
    select: { id: true },
  });
  const autorises = new Set(ordres.map((o) => o.id));
  return situations.filter((s) => autorises.has(s.id));
}
