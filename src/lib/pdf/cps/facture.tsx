import React from "react";
import { DocumentCommercial, type DocumentCommercialData } from "./document-commercial";
import { calculerFacture } from "@/lib/utils/facture-calcul";

function lignesDe(value: unknown): any[] {
  return Array.isArray(value) ? value : [];
}

export function FactureProcessusPdf({ data }: { data: any }) {
  const facture = data;
  const or = facture.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const proforma = facture.__proforma === true || facture.statut === "PROFORMA";
  const lignes = lignesDe(facture.lignes);
  const totalLignes = lignes.reduce((somme, ligne) => somme + Number(ligne.montant ?? 0), 0);
  const calcul = calculerFacture({
    formule: client.formuleFacturation,
    montantTotal: totalLignes || facture.montantTotal || 0,
    tvaPourcent: facture.tvaPourcent ?? client.tvaPourcent ?? 0,
    retenuePourcent: facture.retenuePourcent ?? client.retenuePourcent ?? 0,
    libelleRetenue: facture.libelleRetenue ?? client.libelleRetenue ?? "IR",
  });
  const numero = proforma ? facture.proformaNumero ?? facture.numeroFacture : facture.numeroFacture;
  const date = proforma ? facture.dateProforma ?? facture.dateEmission : facture.dateEmission;
  const bon = or.bonsCommande?.[0] ?? null;
  const doit = client.doitMentions || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—";
  const devis = or.devis ?? null;

  const doc: DocumentCommercialData = {
    mode: proforma ? "PROFORMA" : "FACTURE",
    numero: numero ?? "—",
    date: date ?? new Date(),
    dateEcheance: facture.dateEcheance ?? null,
    dossier: or.numeroOR ?? null,
    referenceBC: bon?.numero ?? null,
    referenceORClient: bon?.numeroORClient ?? null,
    referenceDevis: devis?.numero ?? null,
    client: {
      nom: doit,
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
    objet: or.serviceDorigine || "Réparation et entretien du véhicule",
    lignes: lignes.map((ligne: any) => ({
      designation: ligne.designation,
      reference: ligne.reference,
      quantite: Number(ligne.quantite ?? 0),
      unite: ligne.unite,
      prixUnitaire: Number(ligne.prixUnitaire ?? 0),
      montant: Number(ligne.montant ?? 0),
    })),
    montantHT: calcul.montantHT,
    montantTVA: calcul.tva,
    tvaPourcent: facture.tvaPourcent ?? client.tvaPourcent,
    montantRetenue: calcul.retenue,
    retenuePourcent: facture.retenuePourcent ?? client.retenuePourcent,
    libelleRetenue: facture.libelleRetenue ?? client.libelleRetenue,
    montantTTC: calcul.montantTTC ?? calcul.netAPayer,
    netAPayer: calcul.netAPayer,
    conditions: proforma
      ? "Cette facture proforma ne vaut pas encaissement. Elle devient définitive après validation et exécution des travaux."
      : client.modePaiement
        ? `Paiement : ${client.modePaiement}.`
        : "Paiement selon les conditions convenues.",
    modePaiement: client.modePaiement,
    signatureClient: facture.signatureClient ?? null,
    signatureClientNom: doit,
    proforma,
  };

  return <DocumentCommercial doc={doc} />;
}
