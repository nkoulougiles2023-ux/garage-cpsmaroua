"use server";
import { db } from "@/lib/db";
import { StatutOR } from "@prisma/client";
import { exigerRole } from "./guard";

/**
 * Vue « salle de contrôle » du tableau de bord.
 * Toutes les données sont réelles : aucun objectif ni indicateur inventé.
 * Les dates sont sérialisées en ISO pour pouvoir traverser la frontière
 * serveur → composants clients (horloge, graphique interactif, actualisation).
 */
export async function getDashboardStats() {
  const acces = await exigerRole(["ADMIN"]);
  if (!acces.ok) throw new Error(acces.error);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const debutMoisPrecedent = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const debutSerie = new Date(now.getFullYear(), now.getMonth() - 6, 1);

  const [
    orParStatut,
    etapesActives,
    pieces,
    paiementsMois,
    paiementsPrev,
    paiementsTotal,
    paiementsSerie,
    paiementsParMethode,
    paiementsRecents,
    dossiersActifs,
    impayes,
    prochaineEcheance,
    facturesEnAttente,
    picklistsAValider,
    bonsActifs,
    clientsTotal,
    vehiculesTotal,
    utilisateursActifs,
    orMois,
    orMoisPrecedent,
  ] = await Promise.all([
    db.ordreReparation.groupBy({ by: ["statut"], _count: { _all: true } }),
    db.ordreReparation.groupBy({
      by: ["etape"],
      _count: { _all: true },
      where: { statut: { not: StatutOR.CLOTURE } },
    }),
    db.piece.findMany({
      select: {
        id: true,
        designation: true,
        quantiteEnStock: true,
        seuilAlerte: true,
        categorie: true,
        prixUnitaire: true,
      },
      orderBy: { quantiteEnStock: "desc" },
    }),
    db.paiement.aggregate({
      where: { date: { gte: startOfMonth } },
      _sum: { montant: true },
      _count: { _all: true },
    }),
    db.paiement.aggregate({
      where: { date: { gte: debutMoisPrecedent, lt: startOfMonth } },
      _sum: { montant: true },
      _count: { _all: true },
    }),
    db.paiement.aggregate({ _sum: { montant: true }, _count: { _all: true } }),
    db.paiement.findMany({
      where: { date: { gte: debutSerie } },
      select: { date: true, montant: true },
    }),
    db.paiement.groupBy({
      by: ["methode"],
      where: { date: { gte: startOfMonth } },
      _sum: { montant: true },
      _count: { _all: true },
    }),
    db.paiement.findMany({
      take: 3,
      orderBy: { date: "desc" },
      select: {
        id: true,
        montant: true,
        type: true,
        methode: true,
        date: true,
        ordreReparation: {
          select: { numeroOR: true, vehicle: { select: { matricule: true } } },
        },
      },
    }),
    db.ordreReparation.findMany({
      where: { statut: { not: StatutOR.CLOTURE } },
      take: 8,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        numeroOR: true,
        etape: true,
        statut: true,
        createdAt: true,
        updatedAt: true,
        vehicle: {
          select: {
            marque: true,
            modele: true,
            matricule: true,
            client: { select: { nom: true, prenom: true } },
          },
        },
      },
    }),
    db.facture.aggregate({
      where: { montantRestant: { gt: 0 } },
      _sum: { montantRestant: true },
      _count: { _all: true },
    }),
    db.facture.findFirst({
      where: { montantRestant: { gt: 0 } },
      orderBy: { dateEcheance: "asc" },
      select: {
        id: true,
        numeroFacture: true,
        montantRestant: true,
        dateEcheance: true,
        client: { select: { nom: true, prenom: true } },
        ordreReparation: { select: { numeroOR: true } },
      },
    }),
    db.facture.count({ where: { statut: "EN_ATTENTE" } }),
    db.picklist.count({ where: { statut: { in: ["EN_ATTENTE", "APPROUVE_ADMIN"] } } }),
    db.bonCommande.count({ where: { statut: { in: ["RECU", "EN_COURS"] } } }),
    db.client.count(),
    db.vehicle.count(),
    db.user.count({ where: { isActive: true } }),
    db.ordreReparation.count({ where: { createdAt: { gte: startOfMonth } } }),
    db.ordreReparation.count({
      where: { createdAt: { gte: debutMoisPrecedent, lt: startOfMonth } },
    }),
  ]);

  const compteStatut = (statut: StatutOR) =>
    orParStatut.find((item) => item.statut === statut)?._count._all ?? 0;

  const ordresEnCours = compteStatut(StatutOR.EN_COURS);
  const ordresEnAttente = compteStatut(StatutOR.EN_ATTENTE);
  const ordresClotures = compteStatut(StatutOR.CLOTURE);
  const vehiculesAuGarage = ordresEnCours + ordresEnAttente;

  const piecesEnStock = pieces.filter((piece) => piece.quantiteEnStock > 0).length;
  const stockRuptures = pieces.filter((piece) => piece.quantiteEnStock <= 0).length;
  const stockAlertes = pieces.filter(
    (piece) => piece.quantiteEnStock > 0 && piece.quantiteEnStock <= piece.seuilAlerte
  ).length;
  const stockUnites = pieces.reduce((sum, piece) => sum + piece.quantiteEnStock, 0);

  const revenusParMois = Array.from({ length: 7 }, (_, index) => {
    const mois = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1);
    const suivant = new Date(mois.getFullYear(), mois.getMonth() + 1, 1);
    const paiements = paiementsSerie.filter(
      (paiement) => paiement.date >= mois && paiement.date < suivant
    );
    return {
      label: mois.toLocaleDateString("fr-FR", { month: "short" }),
      value: paiements.reduce((somme, paiement) => somme + paiement.montant, 0),
      count: paiements.length,
    };
  });

  return {
    // Atelier
    vehiculesAuGarage,
    ordresEnCours,
    ordresEnAttente,
    ordresClotures,
    orMois,
    orMoisPrecedent,
    etapesActives: etapesActives.map((item) => ({
      etape: item.etape as string,
      count: item._count._all,
    })),
    dossiersActifs: dossiersActifs.map((dossier) => ({
      id: dossier.id,
      numeroOR: dossier.numeroOR,
      etape: dossier.etape as string,
      statut: dossier.statut as string,
      createdAt: dossier.createdAt.toISOString(),
      updatedAt: dossier.updatedAt.toISOString(),
      vehicule: `${dossier.vehicle.marque} ${dossier.vehicle.modele}`.trim(),
      matricule: dossier.vehicle.matricule,
      client: `${dossier.vehicle.client.prenom} ${dossier.vehicle.client.nom}`.trim(),
    })),

    // Caisse
    revenusMois: paiementsMois._sum.montant ?? 0,
    revenusMoisPrecedent: paiementsPrev._sum.montant ?? 0,
    revenusTotal: paiementsTotal._sum.montant ?? 0,
    revenusParMois,
    paiementsMoisCount: paiementsMois._count._all,
    paiementsTotalCount: paiementsTotal._count._all,
    paiementsParMethode: paiementsParMethode.map((item) => ({
      methode: item.methode as string,
      montant: item._sum.montant ?? 0,
      count: item._count._all,
    })),
    paiementsRecents: paiementsRecents.map((paiement) => ({
      id: paiement.id,
      montant: paiement.montant,
      type: paiement.type as string,
      methode: paiement.methode as string,
      date: paiement.date.toISOString(),
      numeroOR: paiement.ordreReparation.numeroOR,
      matricule: paiement.ordreReparation.vehicle.matricule,
    })),
    impayes: {
      montant: impayes._sum.montantRestant ?? 0,
      count: impayes._count._all,
    },
    prochaineEcheance: prochaineEcheance
      ? {
          id: prochaineEcheance.id,
          numeroFacture: prochaineEcheance.numeroFacture,
          montantRestant: prochaineEcheance.montantRestant,
          dateEcheance: prochaineEcheance.dateEcheance?.toISOString() ?? null,
          client: `${prochaineEcheance.client.prenom} ${prochaineEcheance.client.nom}`.trim(),
          numeroOR: prochaineEcheance.ordreReparation.numeroOR,
        }
      : null,
    facturesEnAttente,

    // Stock & validations
    piecesEnStock,
    stockUnites,
    stockRuptures,
    stockAlertes,
    stockPieces: pieces.map((piece) => ({
      id: piece.id,
      designation: piece.designation,
      quantite: piece.quantiteEnStock,
      seuil: piece.seuilAlerte,
      categorie: piece.categorie,
    })),
    picklistsAValider,
    bonsActifs,

    // Contexte atelier
    clientsTotal,
    vehiculesTotal,
    utilisateursActifs,
  };
}
