import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, cpsStyles } from "./kit";
import { formatDate } from "../shared-styles";

const s = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 3 },
  label: { fontSize: 8, color: "#555555", width: "45%" },
  value: { fontSize: 8.6, fontFamily: "Helvetica-Bold", width: "55%", textAlign: "right" },
});

export function BonCommandePdf({ data }: { data: any }) {
  const bon = data;
  const client = bon.client ?? {};
  const or = bon.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const devis = bon.devis ?? {};

  return (
    <DocumentCps>
      <CpsPage>
        <Text style={{ textAlign: "right", fontSize: 9, marginBottom: 12 }}>Maroua le {formatDate(bon.dateReception)}</Text>
        <Text style={cpsStyles.titre}>ACCUSÉ DE RÉCEPTION DE BON DE COMMANDE</Text>
        <Text style={{ fontSize: 8, color: "#555555", textAlign: "center", marginBottom: 14 }}>
          Référence interne {bon.numero} · Dossier {or.numeroOR ?? "—"}
        </Text>

        <View style={cpsStyles.encadre}>
          <View style={s.row}><Text style={s.label}>Client</Text><Text style={s.value}>{`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—"}</Text></View>
          <View style={s.row}><Text style={s.label}>N° bon de commande client</Text><Text style={s.value}>{bon.numero}</Text></View>
          <View style={s.row}><Text style={s.label}>Date du bon</Text><Text style={s.value}>{bon.dateBon ? formatDate(bon.dateBon) : "—"}</Text></View>
          <View style={s.row}><Text style={s.label}>Reçu par</Text><Text style={s.value}>{bon.source === "EMAIL" ? "E-mail" : "Présentiel"}</Text></View>
          <View style={s.row}><Text style={s.label}>Devis de référence</Text><Text style={s.value}>{devis.numero || "—"}</Text></View>
          <View style={s.row}><Text style={s.label}>Véhicule</Text><Text style={s.value}>{vehicle.marque ?? "—"} {vehicle.modele ?? ""} · {vehicle.matricule ?? "—"}</Text></View>
          <View style={s.row}><Text style={s.label}>Objet</Text><Text style={s.value}>{bon.objet || devis.objet || "—"}</Text></View>
          <View style={s.row}><Text style={s.label}>Montant</Text><Text style={s.value}>{Number(bon.montant ?? 0).toLocaleString("fr-FR")} FCFA</Text></View>
        </View>

        <Text style={[cpsStyles.texte, { marginTop: 10, marginBottom: 10 }]}>
          Nous accusons réception du bon de commande ci-dessus et confirmons l&apos;ouverture des travaux
          après validation de la facture proforma correspondante.
        </Text>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 24 }}>
          <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" />
          <BlocSignature titre="LE CLIENT" nom="Nom & signature" />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
