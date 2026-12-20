import { db } from "@/lib/db";
import { StatutOR } from "@prisma/client";

function debutMois() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function montantFacture(f: { montantRestant: number; montantTotal: number; montantPaye: number }) {
  return {
    total: f.montantTotal,
    reste: f.montantRestant,
    paye: f.montantPaye,
  };
}

/** Données du poste réception : uniquement les fiches 01, 02, 03, 09 et 10. */
export async function getPosteReception() {
  const mois = debutMois();

  const [
    clientsTotal,
    clientsRecents,
    vehiculesRecusMois,
    fichesTotal,
    fichesMois,
    fichesRecentes,
    expertisesTotal,
    expertisesRecentes,
    ordresActifs,
    picklistsTotales,
    picklistsRecentes,
    picklistsParStatut,
  ] = await Promise.all([
    db.client.count(),
    db.client.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { vehicles: { select: { id: true, matricule: true, marque: true, modele: true } } },
    }),
    db.ordreReparation.count({ where: { createdAt: { gte: mois } } }),
    db.ficheEnregistrement.count(),
    db.ficheEnregistrement.count({ where: { createdAt: { gte: mois } } }),
    db.ficheEnregistrement.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        ordreReparation: {
          select: {
            id: true,
            numeroOR: true,
            dateEntree: true,
            vehicle: { select: { matricule: true, marque: true, modele: true, client: { select: { nom: true, prenom: true } } } },
          },
        },
      },
    }),
    db.ficheExpertise.count(),
    db.ficheExpertise.findMany({
      orderBy: { dateExpertise: "desc" },
      take: 5,
      include: {
        ordreReparation: {
          select: {
            id: true,
            numeroOR: true,
            vehicle: { select: { matricule: true, marque: true, modele: true, client: { select: { nom: true, prenom: true } } } },
          },
        },
      },
    }),
    db.ordreReparation.findMany({
      where: { statut: { not: StatutOR.CLOTURE } },
      orderBy: { updatedAt: "desc" },
      include: {
        vehicle: { include: { client: { select: { nom: true, prenom: true, telephone: true } } } },
        ficheEnregistrement: { select: { id: true, numero: true } },
        ficheExpertise: { select: { id: true, numero: true } },
        picklists: { select: { id: true, numeroPicklist: true, statut: true, signatureAdmin: true } },
        devis: { select: { statut: true } },
        bonsCommande: { select: { id: true } },
      },
    }),
    db.picklist.count(),
    db.picklist.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        ordreReparation: {
          select: { id: true, numeroOR: true, vehicle: { select: { matricule: true, marque: true } } },
        },
      },
    }),
    db.picklist.groupBy({ by: ["statut"], _count: { _all: true } }),
  ]);

  const dossiersSansFiche = ordresActifs.filter((o) => !o.ficheEnregistrement);
  const dossiersAExpertiser = ordresActifs.filter(
    (o) => ["ENREGISTREMENT", "EXPERTISE"].includes(o.etape) && !o.ficheExpertise,
  );
  const picklistsACreer = ordresActifs.filter(
    (o) => ["TRAVAUX", "FACTURE"].includes(o.etape) && o.picklists.length === 0,
  );
  const picklistsASuivre = picklistsRecentes.filter((p) =>
    ["EN_ATTENTE", "APPROUVE_ADMIN"].includes(p.statut),
  );

  const dernieresPicklistsPretes = picklistsRecentes.filter(
    (p) => p.signatureAdmin && ["SIGNE", "DELIVRE"].includes(p.statut),
  );

  return {
    clientsTotal,
    clientsRecents,
    vehiculesRecusMois,
    fichesTotal,
    fichesMois,
    fichesRecentes,
    expertisesTotal,
    expertisesRecentes,
    ordresActifs,
    dossiersSansFiche,
    dossiersAExpertiser,
    picklistsTotales,
    picklistsRecentes,
    picklistsParStatut,
    picklistsACreer,
    picklistsASuivre,
    dernieresPicklistsPretes,
  };
}

/** Données du poste contrôle : uniquement les fiches 04, 05, 06, 07, 08, 11, 12 et 13. */
export async function getPosteControle() {
  const [
    ordresActifs,
    devisTotal,
    devisRecents,
    bonsTotal,
    bonsRecents,
    proformasRecentes,
    proformasTotal,
    factures,
    bordereauxRecents,
    bordereauxTotal,
    cloturesRecentes,
    cloturesTotal,
    picklistsASigner,
    entreesStock,
  ] = await Promise.all([
    db.ordreReparation.findMany({
      where: { statut: { not: StatutOR.CLOTURE } },
      orderBy: { updatedAt: "desc" },
      include: {
        vehicle: { include: { client: { select: { nom: true, prenom: true, telephone: true } } } },
        devis: { select: { id: true, numero: true, statut: true } },
        bonsCommande: { select: { id: true, numero: true } },
        facture: { select: { id: true, numeroFacture: true, proformaNumero: true, statut: true, montantRestant: true } },
        bordereauLivraison: { select: { id: true, numero: true } },
        ficheCloture: { select: { id: true, numeroCloture: true } },
      },
    }),
    db.devis.count(),
    db.devis.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: {
        ordreReparation: {
          select: { id: true, numeroOR: true, vehicle: { select: { matricule: true, marque: true, client: { select: { nom: true, prenom: true } } } } },
        },
      },
    }),
    db.bonCommande.count({ where: { ordreReparationId: { not: null } } }),
    db.bonCommande.findMany({
      where: { ordreReparationId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        client: { select: { nom: true, prenom: true } },
        ordreReparation: {
          select: { id: true, numeroOR: true, vehicle: { select: { matricule: true, marque: true } } },
        },
      },
    }),
    db.facture.findMany({
      where: { proformaNumero: { not: null } },
      orderBy: { dateEmission: "desc" },
      take: 5,
      include: {
        client: { select: { nom: true, prenom: true } },
        ordreReparation: { select: { id: true, numeroOR: true } },
      },
    }),
    db.facture.count({ where: { proformaNumero: { not: null } } }),
    db.facture.findMany({
      orderBy: { dateEmission: "desc" },
      include: {
        client: { select: { nom: true, prenom: true, attestationServicesFaits: true } },
        ordreReparation: { select: { id: true, numeroOR: true, vehicle: { select: { matricule: true, marque: true } } } },
      },
    }),
    db.bordereauLivraison.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        ordreReparation: {
          select: {
            id: true,
            numeroOR: true,
            vehicle: { select: { matricule: true, marque: true, client: { select: { nom: true, prenom: true } } } },
          },
        },
      },
    }),
    db.bordereauLivraison.count(),
    db.ficheCloture.findMany({
      orderBy: { dateGeneration: "desc" },
      take: 5,
      include: {
        ordreReparation: {
          select: {
            id: true,
            numeroOR: true,
            vehicle: { select: { matricule: true, marque: true, client: { select: { nom: true, prenom: true } } } },
          },
        },
      },
    }),
    db.ficheCloture.count(),
    db.picklist.findMany({
      where: { statut: "APPROUVE_ADMIN" },
      orderBy: { createdAt: "desc" },
      include: { ordreReparation: { select: { numeroOR: true } }, items: { select: { id: true } } },
    }),
    db.mouvementStock.findMany({
      where: { type: "ENTREE", statutValidation: "EN_ATTENTE" },
      orderBy: { date: "desc" },
      include: {
        piece: { select: { codeBarre: true, designation: true } },
        effectuePar: { select: { nom: true, prenom: true } },
      },
    }),
  ]);

  const devisAExaminer = ordresActifs.filter((o) => !o.devis && o.etape === "DEVIS");
  const bonsAEnregistrer = ordresActifs.filter(
    (o) =>
      o.bonsCommande.length === 0 &&
      (Boolean(o.devis) || ["DEVIS", "BON_COMMANDE", "PROFORMA"].includes(o.etape)),
  );
  const proformasAValider = factures.filter((f) => f.statut === "PROFORMA");
  const facturesAEmettre = ordresActifs.filter(
    (o) => o.etape === "FACTURE" && (!o.facture || o.facture.statut === "PROFORMA"),
  );
  const bordereauxAEnregistrer = ordresActifs.filter(
    (o) => o.etape === "LIVRAISON" && !o.bordereauLivraison,
  );
  const cloturesAEmettre = ordresActifs.filter((o) => Boolean(o.facture) && !o.ficheCloture);
  const facturesProcessus = factures.filter((f) => f.statut !== "PROFORMA");
  const attestations = factures.filter((f) => f.client.attestationServicesFaits);
  const facturesImpayees = factures.filter((f) => f.montantRestant > 0);
  const montantImpaye = facturesImpayees.reduce((s, f) => s + f.montantRestant, 0);

  return {
    ordresActifs,
    devisTotal,
    devisRecents,
    bonsTotal,
    bonsRecents,
    proformasRecentes,
    proformasTotal,
    factures,
    facturesProcessus,
    bordereauxRecents,
    bordereauxTotal,
    cloturesRecentes,
    cloturesTotal,
    attestations,
    facturesImpayees,
    montantImpaye,
    devisAExaminer,
    bonsAEnregistrer,
    proformasAValider,
    facturesAEmettre,
    bordereauxAEnregistrer,
    cloturesAEmettre,
    picklistsASigner,
    entreesStock,
    montantFacture,
  };
}
