import { db } from "@/lib/db";
import { generateNumeroFacture } from "@/lib/utils/numbering";
import { detecterPreset, donneesProfilDepuisPreset } from "@/lib/facturation-presets";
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
      statut:
        ordre.facture.statut === "PROFORMA"
          ? "PROFORMA"
          : montants.montantRestant <= 0
            ? "PAYEE"
            : "EN_ATTENTE",
    },
  });
}

/**
 * Applique automatiquement le modèle d'une société connue (OLAM, CFAO, FNE,
 * FEICOM, OCHA/PAM, OIM/PNUD/ACMS/JHPIEGO, ACF, CICR/CIMA) d'après son nom.
 * Les profils déjà configurés ne sont jamais écrasés ; les autres clients
 * restent en modèle STANDARD.
 */
export async function appliquerProfilAutomatique(clientId: string) {
  const client = await db.client.findUnique({
    where: { id: clientId },
    select: {
      id: true,
      nom: true,
      prenom: true,
      modeleFacture: true,
      prefixeFacture: true,
      modeleNumero: true,
      tvaPourcent: true,
      retenuePourcent: true,
      formuleFacturation: true,
    },
  });
  if (!client) return null;

  const dejaConfigure =
    Boolean(client.modeleNumero) ||
    Boolean(client.prefixeFacture) ||
    Boolean(client.tvaPourcent) ||
    Boolean(client.retenuePourcent) ||
    Boolean(client.formuleFacturation);
  if (dejaConfigure) return client;

  const detection = detecterPreset(`${client.prenom} ${client.nom}`);
  if (!detection) return client;

  await db.client.update({
    where: { id: clientId },
    data: donneesProfilDepuisPreset(detection.preset, detection.prefixe),
  });
  return client;
}

/**
 * Numéro de facture selon le profil du client.
 * Si le client a un préfixe + modèle (ex. "{seq3}/{prefixe}/CPS/{yy}"),
 * on incrémente son compteur propre ; sinon on garde la séquence globale.
 */
export async function genererNumeroFacturePourClient(clientId: string): Promise<string> {
  const client = await db.client.findUnique({
    where: { id: clientId },
    select: { prefixeFacture: true, modeleNumero: true, compteurFacture: true },
  });
  if (!client?.modeleNumero) {
    return generateNumeroFacture();
  }
  if (client.modeleNumero.includes("{prefixe}") && !client.prefixeFacture) {
    return generateNumeroFacture();
  }

  const seq = client.compteurFacture + 1;
  await db.client.update({ where: { id: clientId }, data: { compteurFacture: seq } });

  const maintenant = new Date();
  return client.modeleNumero
    .replace(/\{seq4\}/g, String(seq).padStart(4, "0"))
    .replace(/\{seq3\}/g, String(seq).padStart(3, "0"))
    .replace(/\{seq\}/g, String(seq))
    .replace(/\{prefixe\}/g, client.prefixeFacture ?? "")
    .replace(/\{yyyy\}/g, String(maintenant.getFullYear()))
    .replace(/\{yy\}/g, String(maintenant.getFullYear()).slice(-2))
    // Les factures réelles CPS utilisent un suffixe mois + année : 526 = mai 2026, 1026 = octobre 2026.
    .replace(/\{mm\}/g, String(maintenant.getMonth() + 1).padStart(2, "0"))
    .replace(/\{m\}/g, String(maintenant.getMonth() + 1));
}

/**
 * Émet une facture PROFORMA (avant clôture) avec le numéro du client.
 * Elle sera finalisée automatiquement à la clôture du dossier.
 */
export async function creerFactureProforma(ordreReparationId: string) {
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

  await appliquerProfilAutomatique(ordre.vehicle.client.id);

  if (ordre.facture) {
    if (ordre.facture.statut === "PROFORMA") {
      return { data: ordre.facture, dejaExistante: true };
    }
    return { error: "Une facture existe déjà pour ce dossier." as const };
  }

  const montants = calculerMontants(ordre.picklists, ordre.paiements);
  if (montants.montantTotal <= 0) {
    return {
      error:
        "Aucun montant à facturer pour l'instant : enregistrez d'abord les pièces et la main-d'œuvre du dossier (picklists).",
    } as const;
  }

  const numeroFacture = await genererNumeroFacturePourClient(ordre.vehicle.client.id);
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
      statut: "PROFORMA",
    },
  });
  return { data: facture };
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

  await appliquerProfilAutomatique(ordre.vehicle.client.id);
  const montants = calculerMontants(ordre.picklists, ordre.paiements);

  if (ordre.facture) {
    // Une proforma devient la facture définitive à la clôture : on la
    // recalcule et on lui donne son statut de facture.
    if (ordre.facture.statut === "PROFORMA") {
      const facture = await db.facture.update({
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
      return { data: facture, dejaExistante: true };
    }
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
    const numeroFacture = await genererNumeroFacturePourClient(ordre.vehicle.client.id);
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
