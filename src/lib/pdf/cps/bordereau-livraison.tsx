import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, cpsStyles } from "./kit";
import { formatDate } from "../shared-styles";

const s = StyleSheet.create({
  colRef: { width: "32%" },
  colDes: { width: "48%" },
  colQte: { width: "20%", textAlign: "center" },
  paragraphe: { fontSize: 9.2, lineHeight: 1.55, marginBottom: 10 },
  tableLigne: {
    flexDirection: "row",
    borderBottomWidth: 0.8,
    borderBottomColor: "#111111",
    paddingVertical: 4,
    paddingHorizontal: 4,
    minHeight: 18,
  },
  entete: {
    flexDirection: "row",
    borderWidth: 0.8,
    borderColor: "#111111",
    backgroundColor: "#f0f0ee",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
});

function normaliserLignes(value: unknown): any[] {
  if (!Array.isArray(value)) return [];
  return value;
}

export function BordereauLivraisonPdf({ data }: { data: any }) {
  const bordereau = data;
  const or = bordereau.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const lignes = normaliserLignes(bordereau.lignes);
  const service = bordereau.service || or.serviceDorigine || "—";

  return (
    <DocumentCps>
      <CpsPage>
        <Text style={{ textAlign: "right", fontSize: 9, marginBottom: 12 }}>
          Maroua le {formatDate(bordereau.dateLivraison)}
        </Text>
        <Text style={[cpsStyles.titre, { fontSize: 14 }]}>BORDEREAU DE LIVRAISON</Text>
        <Text style={{ textAlign: "center", fontSize: 8, color: "#555555", marginBottom: 16 }}>
          N° {bordereau.numero} · Dossier {or.numeroOR ?? "—"}
        </Text>

        <Text style={s.paragraphe}>
          Le véhicule, marque {vehicle.marque || "—"} IMM : {vehicle.matricule || "—"} CH :{" "}
          {vehicle.numeroChassis || "—"} était dans notre garage pour {service}. À cet effet nous
          avons réparé et acheté les pièces suivantes :
        </Text>

        <View>
          <View style={s.entete}>
            <Text style={[s.colRef, { fontFamily: "Helvetica-Bold", fontSize: 8.6 }]}>RÉFÉRENCES</Text>
            <Text style={[s.colDes, { fontFamily: "Helvetica-Bold", fontSize: 8.6 }]}>DÉSIGNATIONS</Text>
            <Text style={[s.colQte, { fontFamily: "Helvetica-Bold", fontSize: 8.6 }]}>Qté</Text>
          </View>
          {lignes.length === 0 ? (
            <View style={s.tableLigne}>
              <Text style={[s.colRef, { fontSize: 8.4 }]}>—</Text>
              <Text style={[s.colDes, { fontSize: 8.4 }]}>Aucune pièce enregistrée</Text>
              <Text style={[s.colQte, { fontSize: 8.4 }]}>—</Text>
            </View>
          ) : (
            lignes.map((ligne, index) => (
              <View key={`${ligne.reference ?? "ligne"}-${index}`} style={s.tableLigne}>
                <Text style={[s.colRef, { fontSize: 8.4 }]}>{ligne.reference || "//"}</Text>
                <Text style={[s.colDes, { fontSize: 8.4 }]}>{ligne.designation || "—"}</Text>
                <Text style={[s.colQte, { fontSize: 8.4 }]}>{ligne.quantite ?? "//"}</Text>
              </View>
            ))
          )}
          <View style={[s.tableLigne, { borderBottomWidth: 0.8 }]}>
            <Text style={[s.colRef, { fontSize: 8.4 }]}>//</Text>
            <Text style={[s.colDes, { fontSize: 8.4 }]}>MAIN D&apos;ŒUVRE</Text>
            <Text style={[s.colQte, { fontSize: 8.4 }]}>//</Text>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={s.paragraphe}>
            {bordereau.observation || "Après réparation nous avons rien remarqué comme défaut."}
          </Text>
          <Text style={s.paragraphe}>
            Nous restons ouverts à toutes vos préoccupations. Dans l&apos;attente d&apos;une suite
            favorable recevez nos salutations les plus distinguées.
          </Text>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
          <BlocSignature
            titre="LE CLIENT"
            nom={bordereau.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim()}
            signature={bordereau.signatureClient}
          />
          <BlocSignature titre="LE VIGILE" nom={bordereau.livrePar} signature={bordereau.signatureVigile} />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
