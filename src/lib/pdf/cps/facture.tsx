import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, cpsStyles, couleurs } from "./kit";
import { formatDate } from "../shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";
import { calculerFacture } from "@/lib/utils/facture-calcul";

const s = StyleSheet.create({
  cNum: { width: "7%" },
  cDes: { width: "43%" },
  cRef: { width: "16%" },
  cQte: { width: "8%", textAlign: "center" },
  cPu: { width: "13%", textAlign: "right" },
  cTot: { width: "13%", textAlign: "right" },
  th: { fontSize: 7.4, fontFamily: "Helvetica-Bold" },
  td: { fontSize: 7.9 },
  table: { borderWidth: 0.8, borderColor: couleurs.filet, marginTop: 10, marginBottom: 6 },
  head: { flexDirection: "row", backgroundColor: "#ececea", borderBottomWidth: 0.8, borderBottomColor: couleurs.filet, paddingVertical: 4, paddingHorizontal: 3 },
  row: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: "#999999", paddingVertical: 3.5, paddingHorizontal: 3, minHeight: 16 },
  total: { flexDirection: "row", borderTopWidth: 0.5, borderTopColor: "#777777", paddingVertical: 3, paddingHorizontal: 4 },
  totalLabel: { flex: 1, textAlign: "right", paddingRight: 8, fontSize: 8.4 },
  totalValue: { width: 100, textAlign: "right", fontSize: 8.7, fontFamily: "Helvetica-Bold" },
  totalForte: { fontSize: 9.4, fontFamily: "Helvetica-Bold" },
  infoBox: { borderWidth: 0.6, borderColor: "#999999", padding: 6, marginTop: 10 },
});

function formater(n: number) {
  const valeur = Math.round(Number(n) || 0);
  const signe = valeur < 0 ? "-" : "";
  return signe + String(Math.abs(valeur)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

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
  const bon = or.bonsCommande?.[0];
  const totalHeures = lignes.reduce((somme, ligne) => somme + (Number(ligne.heures) || 0), 0);
  const doit = client.doitMentions || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim();

  return (
    <DocumentCps>
      <CpsPage>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
          <View>
            <Text style={[cpsStyles.titre, { textAlign: "left" }]}>
              {proforma ? "FACTURE PROFORMA" : "FACTURE"} N° {numero}
            </Text>
            <Text style={cpsStyles.texteGras}>DATE : {formatDate(date)}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 8, color: couleurs.gris }}>DOSSIER</Text>
            <Text style={cpsStyles.texteGras}>{or.numeroOR ?? "—"}</Text>
          </View>
        </View>

        <View style={{ marginBottom: 6 }}>
          <Text style={cpsStyles.texteGras}>DOIT : {doit || "—"}</Text>
          {client.doitMentions ? <Text style={cpsStyles.texte}>{client.doitMentions}</Text> : null}
          <Text style={cpsStyles.texteGras}>
            MARQUE : {vehicle.marque ?? "—"}   IMM : {vehicle.matricule ?? "—"}
          </Text>
          <Text style={cpsStyles.texte}>
            CH : {vehicle.numeroChassis ?? "—"} · Kilométrage : {Number(or.kilometrage ?? 0).toLocaleString("fr-FR")} km
          </Text>
          <Text style={cpsStyles.texte}>POUR : {or.serviceDorigine || "Réparation et entretien du véhicule"}</Text>
          {bon ? <Text style={cpsStyles.texteGras}>N°BC {bon.numero}</Text> : null}
          {proforma ? <Text style={{ fontSize: 9, fontFamily: "Helvetica-Bold", color: "#8a1c1c", marginTop: 3 }}>FACTURE PROFORMA — NE VAUT PAS ENCAISSEMENT</Text> : null}
        </View>

        <View style={s.table}>
          <View style={s.head}>
            <Text style={[s.cNum, s.th]}>N°</Text>
            <Text style={[s.cDes, s.th]}>DÉSIGNATION</Text>
            <Text style={[s.cRef, s.th]}>RÉFÉRENCE</Text>
            <Text style={[s.cQte, s.th]}>QTÉ</Text>
            <Text style={[s.cPu, s.th]}>P.U.</Text>
            <Text style={[s.cTot, s.th]}>PRIX TOTAL</Text>
          </View>
          {lignes.length === 0 ? (
            <View style={s.row}>
              <Text style={[s.cDes, s.td]}>Aucune ligne enregistrée</Text>
            </View>
          ) : (
            lignes.map((ligne: any, index: number) => (
              <View key={index} style={s.row}>
                <Text style={[s.cNum, s.td]}>{index + 1}</Text>
                <Text style={[s.cDes, s.td]}>{ligne.designation}</Text>
                <Text style={[s.cRef, s.td]}>{ligne.reference || "—"}</Text>
                <Text style={[s.cQte, s.td]}>{Number(ligne.quantite)}</Text>
                <Text style={[s.cPu, s.td]}>{formater(ligne.prixUnitaire)}</Text>
                <Text style={[s.cTot, s.td]}>{formater(ligne.montant)}</Text>
              </View>
            ))
          )}
        </View>

        <View style={{ alignSelf: "flex-end", width: 310 }}>
          <View style={s.total}><Text style={s.totalLabel}>MONTANT HT</Text><Text style={s.totalValue}>{formater(calcul.montantHT)} FCFA</Text></View>
          {calcul.tva > 0 && <View style={s.total}><Text style={s.totalLabel}>TVA ({facture.tvaPourcent ?? client.tvaPourcent ?? 0} %)</Text><Text style={s.totalValue}>{formater(calcul.tva)} FCFA</Text></View>}
          {calcul.retenue > 0 && <View style={s.total}><Text style={s.totalLabel}>{facture.libelleRetenue || client.libelleRetenue || "IR"} ({facture.retenuePourcent ?? client.retenuePourcent ?? 0} %)</Text><Text style={s.totalValue}>- {formater(calcul.retenue)} FCFA</Text></View>}
          {calcul.montantTTC !== null && <View style={s.total}><Text style={s.totalLabel}>MONTANT TTC</Text><Text style={s.totalValue}>{formater(calcul.montantTTC)} FCFA</Text></View>}
          <View style={[s.total, { borderTopWidth: 1.2, borderTopColor: "#111111" }]}>
            <Text style={[s.totalLabel, s.totalForte]}>NET À PAYER</Text>
            <Text style={[s.totalValue, s.totalForte]}>{formater(calcul.netAPayer)} FCFA</Text>
          </View>
        </View>

        <Text style={{ fontSize: 8.5, fontStyle: "italic", marginTop: 8 }}>
          Arrêté la présente facture {proforma ? "PROFORMA " : ""}à la somme de : {montantEnLettres(calcul.netAPayer)}
        </Text>

        {client.afficherServices || client.modePaiement ? (
          <View style={s.infoBox}>
            <Text style={{ fontSize: 8, fontFamily: "Helvetica-Bold", marginBottom: 3 }}>INFORMATION SUR LES SERVICES RENDUS</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Net à payer : {formater(calcul.netAPayer)} FCFA</Text>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Mode de paiement : {client.modePaiement || "—"}</Text>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Date limite : {client.delaiPaiement || formatDate(facture.dateEcheance ?? new Date())}</Text>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Total heures : {totalHeures || "—"}</Text>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Date d&apos;entrée : {formatDate(or.dateEntree ?? new Date())}</Text>
              <Text style={{ width: "50%", fontSize: 7.7 }}>Date de sortie : {or.dateSortie ? formatDate(or.dateSortie) : "—"}</Text>
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: 12 }}>
          <Text style={cpsStyles.texte}>J&apos;approuve que toutes ces informations soient exactes :</Text>
          <Text style={[cpsStyles.texte, { marginBottom: 2 }]}>Nom &amp; signature :</Text>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
          <BlocSignature titre="LE CLIENT" nom="" />
          <BlocSignature titre="LE DIRECTEUR" nom="SAIDOU HAMAN" />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
