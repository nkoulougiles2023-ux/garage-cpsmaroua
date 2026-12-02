import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, cpsStyles, couleurs } from "./kit";
import { formatDate } from "../shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

const s = StyleSheet.create({
  col: { flexDirection: "row" },
  cNum: { width: "6%" },
  cDes: { width: "42%" },
  cRef: { width: "18%" },
  cQte: { width: "8%", textAlign: "center" },
  cPu: { width: "13%", textAlign: "right" },
  cTot: { width: "13%", textAlign: "right" },
  th: { fontSize: 7.4, fontFamily: "Helvetica-Bold" },
  td: { fontSize: 7.9 },
  metaRow: { flexDirection: "row", marginBottom: 4 },
  metaLabel: { width: 105, fontSize: 8, fontFamily: "Helvetica-Bold" },
  metaValue: { flex: 1, fontSize: 8.4 },
  lignesTable: { borderWidth: 0.8, borderColor: couleurs.filet, marginTop: 10, marginBottom: 6 },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 4,
    paddingHorizontal: 3,
  },
  ligne: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 3.5,
    paddingHorizontal: 3,
    minHeight: 16,
  },
  total: {
    flexDirection: "row",
    borderTopWidth: 0.5,
    borderTopColor: "#777777",
    paddingVertical: 3,
    paddingHorizontal: 4,
  },
  totalLabel: { flex: 1, textAlign: "right", paddingRight: 8, fontSize: 8.4 },
  totalValue: { width: 96, textAlign: "right", fontSize: 8.7, fontFamily: "Helvetica-Bold" },
  totalForte: { fontSize: 9.2, fontFamily: "Helvetica-Bold" },
});

function formater(n: number) {
  const valeur = Math.round(Number(n) || 0);
  const signe = valeur < 0 ? "-" : "";
  return signe + String(Math.abs(valeur)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function DevisPdf({ data }: { data: any }) {
  const devis = data;
  const or = devis.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const lignes = devis.lignes ?? [];

  return (
    <DocumentCps>
      <CpsPage>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
          <View>
            <Text style={cpsStyles.titre}>DEVIS N° {devis.numero}</Text>
            <Text style={cpsStyles.texteGras}>Date : {formatDate(devis.dateDevis)}</Text>
            <Text style={cpsStyles.texte}>Validité : {devis.validiteJours} jours ({formatDate(devis.dateValidite)})</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 8, color: couleurs.gris }}>DOSSIER</Text>
            <Text style={cpsStyles.texteGras}>{or.numeroOR ?? "—"}</Text>
          </View>
        </View>

        <View style={{ marginBottom: 8 }}>
          <Text style={cpsStyles.texteGras}>CLIENT : {`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || devis.clientNom || "—"}</Text>
          <Text style={cpsStyles.texte}>Téléphone : {client.telephone ?? "—"}{client.adresse ? ` · ${client.adresse}` : ""}</Text>
          <Text style={cpsStyles.texte}>
            Véhicule : {vehicle.marque ?? "—"} {vehicle.modele ?? ""} · IMM {vehicle.matricule ?? "—"} · Châssis {vehicle.numeroChassis ?? "—"}
          </Text>
          {devis.objet ? <Text style={cpsStyles.texte}>Objet : {devis.objet}</Text> : null}
        </View>

        <View style={s.lignesTable}>
          <View style={s.headerRow}>
            <Text style={[s.cNum, s.th]}>N°</Text>
            <Text style={[s.cDes, s.th]}>DÉSIGNATION</Text>
            <Text style={[s.cRef, s.th]}>RÉFÉRENCE</Text>
            <Text style={[s.cQte, s.th]}>QTÉ</Text>
            <Text style={[s.cPu, s.th]}>P.U.</Text>
            <Text style={[s.cTot, s.th]}>PRIX TOTAL</Text>
          </View>
          {lignes.map((ligne: any, index: number) => (
            <View key={ligne.id ?? index} style={s.ligne}>
              <Text style={[s.cNum, s.td]}>{index + 1}</Text>
              <Text style={[s.cDes, s.td]}>{ligne.designation}</Text>
              <Text style={[s.cRef, s.td]}>{ligne.reference || "—"}</Text>
              <Text style={[s.cQte, s.td]}>{Number(ligne.quantite)}</Text>
              <Text style={[s.cPu, s.td]}>{formater(ligne.prixUnitaire)}</Text>
              <Text style={[s.cTot, s.td]}>{formater(ligne.montant)}</Text>
            </View>
          ))}
        </View>

        <View style={{ alignSelf: "flex-end", width: 300 }}>
          <View style={s.total}><Text style={s.totalLabel}>MONTANT HT</Text><Text style={s.totalValue}>{formater(devis.montantHT)} FCFA</Text></View>
          {devis.montantTVA > 0 && <View style={s.total}><Text style={s.totalLabel}>TVA ({devis.tvaPourcent ?? 0} %)</Text><Text style={s.totalValue}>{formater(devis.montantTVA)} FCFA</Text></View>}
          {devis.montantRetenue > 0 && <View style={s.total}><Text style={s.totalLabel}>{devis.libelleRetenue || "IR"} ({devis.retenuePourcent ?? 0} %)</Text><Text style={s.totalValue}>- {formater(devis.montantRetenue)} FCFA</Text></View>}
          {devis.montantTTC !== devis.netAPayer && <View style={s.total}><Text style={s.totalLabel}>MONTANT TTC</Text><Text style={s.totalValue}>{formater(devis.montantTTC)} FCFA</Text></View>}
          <View style={[s.total, { borderTopWidth: 1.2, borderTopColor: "#111111" }]}><Text style={[s.totalLabel, s.totalForte]}>NET À PAYER</Text><Text style={[s.totalValue, s.totalForte]}>{formater(devis.netAPayer)} FCFA</Text></View>
        </View>

        <Text style={{ fontSize: 8.6, fontStyle: "italic", marginTop: 8, marginBottom: 8 }}>
          Arrêté le présent devis à la somme de : {montantEnLettres(devis.netAPayer)}
        </Text>

        {devis.conditions ? (
          <View style={cpsStyles.encadre}>
            <Text style={cpsStyles.blocTitre}>Conditions</Text>
            <Text style={cpsStyles.texte}>{devis.conditions}</Text>
          </View>
        ) : (
          <View style={cpsStyles.encadre}>
            <Text style={cpsStyles.blocTitre}>Conditions</Text>
            <Text style={cpsStyles.texte}>
              Devis valable {devis.validiteJours} jours. Travaux après réception du bon de commande et validation de la proforma.
              Pièces neuves ou d&apos;origine selon disponibilité. Garantie selon les conditions CPS.
            </Text>
          </View>
        )}

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 18 }}>
          <BlocSignature
            titre="BON POUR ACCORD — LE CLIENT"
            nom={`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "Nom, date et signature"}
            signature={devis.signatureClient}
          />
          <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
