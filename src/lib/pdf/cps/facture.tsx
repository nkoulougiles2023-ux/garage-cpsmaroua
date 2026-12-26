import React from "react";
import { DocumentCommercial, type DocumentCommercialData } from "./document-commercial";
import { calculerTotauxAjoutes, LIBELLE_IR_DEVIS } from "@/lib/utils/devis-calcul";

function lignesDe(value: unknown): any[] {
  return Array.isArray(value) ? value : [];
}

export function FactureProcessusPdf({ data }: { data: any }) {
  const facture = data;
  const or = facture.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const proforma = facture.__proforma === true || facture.statut === "PROFORMA";
  const toutesLignes = lignesDe(facture.lignes);
  const lignes = toutesLignes.filter((ligne: any) => ligne.type !== "MAIN_OEUVRE");
  const totalLignes = toutesLignes.reduce((somme, ligne) => somme + Number(ligne.montant ?? 0), 0);
  const baseHT = totalLignes > 0 ? totalLignes : Number(facture.montantTotal ?? 0);
  const mainOeuvreMontant = toutesLignes.length
    ? toutesLignes
        .filter((ligne: any) => ligne.type === "MAIN_OEUVRE")
        .reduce((somme, ligne) => somme + Number(ligne.montant ?? 0), 0)
    : Number(facture.montantMainOeuvre ?? 0);
  const tvaPourcent = Number(facture.tvaPourcent ?? 0);
  const retenuePourcent = Number(facture.retenuePourcent ?? 0);
  const libelleRetenue = facture.libelleRetenue ?? LIBELLE_IR_DEVIS;
  // TVA et IR sont les taxes optionnelles décidées dans le devis : ajoutées au total.
  const totaux = calculerTotauxAjoutes(baseHT, tvaPourcent, retenuePourcent);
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
    mainOeuvreMontant,
    taxesAjoutees: true,
    montantHT: totaux.montantHT,
    montantTVA: totaux.tva,
    tvaPourcent,
    montantRetenue: totaux.ir,
    retenuePourcent,
    libelleRetenue,
    montantTTC: totaux.montantTTC,
    netAPayer: totaux.netAPayer,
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
