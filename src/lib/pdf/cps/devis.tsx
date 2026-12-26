import React from "react";
import { DocumentCommercial, type DocumentCommercialData } from "./document-commercial";

export function DevisPdf({ data }: { data: any }) {
  const devis = data;
  const or = devis.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const bon = devis.bonCommande ?? or.bonsCommande?.[0] ?? null;
  const toutesLignes = Array.isArray(devis.lignes) ? devis.lignes : [];
  const lignes = toutesLignes.filter((ligne: any) => ligne.type !== "MAIN_OEUVRE");
  const mainOeuvreMontant = toutesLignes
    .filter((ligne: any) => ligne.type === "MAIN_OEUVRE")
    .reduce((somme: number, ligne: any) => somme + Number(ligne.montant ?? 0), 0);

  const doc: DocumentCommercialData = {
    mode: "DEVIS",
    numero: devis.numero,
    date: devis.dateDevis,
    dateValidite: devis.dateValidite,
    dossier: or.numeroOR ?? null,
    referenceBC: bon?.numero ?? null,
    referenceORClient: bon?.numeroORClient ?? null,
    client: {
      nom: `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || devis.clientNom || "—",
      telephone: client.telephone,
      email: client.email,
      adresse: client.adresse,
      doitMentions: client.doitMentions,
    },
    vehicule: {
      marque: vehicle.marque,
      modele: vehicle.modele,
      immatriculation: vehicle.matricule,
      chassis: vehicle.numeroChassis,
      kilometrage: Number(or.kilometrage ?? 0),
      service: or.serviceDorigine,
    },
    objet: devis.objet,
    lignes: lignes.map((ligne: any) => ({
      designation: ligne.designation,
      reference: ligne.reference,
      quantite: Number(ligne.quantite ?? 0),
      unite: ligne.unite,
      prixUnitaire: Number(ligne.prixUnitaire ?? 0),
      montant: Number(ligne.montant ?? 0),
    })),
    mainOeuvreMontant,
    taxesAjoutees: true,
    montantHT: Number(devis.montantHT ?? 0),
    montantTVA: Number(devis.montantTVA ?? 0),
    tvaPourcent: devis.tvaPourcent,
    montantRetenue: Number(devis.montantRetenue ?? 0),
    retenuePourcent: devis.retenuePourcent,
    libelleRetenue: devis.libelleRetenue,
    montantTTC: Number(devis.montantTTC ?? 0),
    netAPayer: Number(devis.netAPayer ?? 0),
    conditions: devis.conditions,
    modePaiement: client.modePaiement,
    signatureClient: devis.signatureClient,
    signatureClientNom: `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || devis.clientNom || null,
    proforma: false,
  };

  return <DocumentCommercial doc={doc} />;
}
