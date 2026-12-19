import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  intro: {
    fontSize: 9.8,
    lineHeight: 1.68,
    textAlign: "justify",
  },
  introCompact: { fontSize: 8.7, lineHeight: 1.48 },
  infoBox: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  infoGrid: { flexDirection: "row", columnGap: 22 },
  infoCol: { flex: 1 },
  infoLigne: { flexDirection: "row", marginBottom: 6, alignItems: "flex-start" },
  infoLabel: { width: 98, fontSize: 8.4, color: couleurs.gris, textTransform: "uppercase", letterSpacing: 0.25, paddingTop: 1 },
  infoValeur: { flex: 1, fontSize: 9.4, fontFamily: "Helvetica-Bold" },
  sectionTitre: {
    fontSize: 10.2,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.35,
    color: VERT_CPS,
    borderBottomWidth: 0.8,
    borderBottomColor: VERT_CPS,
    paddingBottom: 4,
    marginBottom: 8,
  },
  colRef: { width: "30%" },
  colDes: { width: "50%" },
  colQte: { width: "20%", textAlign: "center" },
  tableLigne: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 9,
    paddingHorizontal: 6,
    minHeight: 28,
  },
  tableLigneCompact: { paddingVertical: 2.4, minHeight: 13 },
  entete: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  enteteCompact: { paddingVertical: 3.5 },
  th: { fontSize: 8.4, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.25 },
  td: { fontSize: 9.4, lineHeight: 1.35 },
  dernier: { borderBottomWidth: 0.8, borderBottomColor: couleurs.filet },
  observation: {
    borderLeftWidth: 2,
    borderLeftColor: VERT_CPS,
    paddingLeft: 10,
    paddingVertical: 3,
  },
  observationLabel: {
    fontSize: 8.6,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: VERT_CPS,
    marginBottom: 4,
  },
  observationTexte: { fontSize: 9.6, lineHeight: 1.6 },
  politesse: { fontSize: 9.5, lineHeight: 1.6, color: "#333333" },
  note: {
    fontSize: 9.2,
    lineHeight: 1.55,
    color: "#333333",
    borderLeftWidth: 2,
    borderLeftColor: VERT_CPS,
    paddingLeft: 10,
    paddingVertical: 2,
  },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
});

function normaliserLignes(value: unknown): any[] {
  if (!Array.isArray(value)) return [];
  return value;
}

const STATUTS: Record<string, string> = {
  BROUILLON: "Brouillon",
  SIGNE: "Signé",
  LIVRE: "Livré",
};

export function BordereauLivraisonPdf({ data }: { data: any }) {
  const bordereau = data;
  const or = bordereau.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const lignes = normaliserLignes(bordereau.lignes);
  const service = bordereau.service || or.serviceDorigine || "—";
  const compact = lignes.length > 6;
  const nomClient =
    bordereau.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—";

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="BORDEREAU DE LIVRAISON"
            reference={`N° ${bordereau.numero} · Dossier ${or.numeroOR ?? "—"}`}
            date={formatDate(bordereau.dateLivraison)}
          />

          <Text style={compact ? [s.intro, s.introCompact] : s.intro}>
            Le véhicule, marque {vehicle.marque || "—"} IMM : {vehicle.matricule || "—"} CH :{" "}
            {vehicle.numeroChassis || "—"} était dans notre garage pour {service}. À cet effet nous
            avons réparé et acheté les pièces suivantes :
          </Text>

          <View style={s.infoBox}>
            <View style={s.infoGrid}>
              <View style={s.infoCol}>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Client</Text>
                  <Text style={s.infoValeur}>{nomClient}</Text>
                </View>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Téléphone</Text>
                  <Text style={s.infoValeur}>{client.telephone || "—"}</Text>
                </View>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Véhicule</Text>
                  <Text style={s.infoValeur}>
                    {[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"}
                  </Text>
                </View>
                <View style={[s.infoLigne, { marginBottom: 0 }]}>
                  <Text style={s.infoLabel}>Immatriculation</Text>
                  <Text style={s.infoValeur}>{vehicle.matricule || "—"}</Text>
                </View>
              </View>
              <View style={s.infoCol}>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Service</Text>
                  <Text style={s.infoValeur}>{service}</Text>
                </View>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Date de livraison</Text>
                  <Text style={s.infoValeur}>{formatDate(bordereau.dateLivraison)}</Text>
                </View>
                <View style={s.infoLigne}>
                  <Text style={s.infoLabel}>Livré par</Text>
                  <Text style={s.infoValeur}>{bordereau.livrePar || "—"}</Text>
                </View>
                <View style={[s.infoLigne, { marginBottom: 0 }]}>
                  <Text style={s.infoLabel}>Statut</Text>
                  <Text style={s.infoValeur}>
                    {STATUTS[bordereau.statut as string] ?? bordereau.statut ?? "—"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Travaux effectués et pièces remises</Text>
            <View>
              <View style={compact ? [s.entete, s.enteteCompact] : s.entete}>
                <Text style={[s.colRef, s.th]}>Références</Text>
                <Text style={[s.colDes, s.th]}>Désignations</Text>
                <Text style={[s.colQte, s.th]}>Qté</Text>
              </View>
              {lignes.length === 0 ? (
                <View style={compact ? [s.tableLigne, s.tableLigneCompact] : s.tableLigne}>
                  <Text style={[s.colRef, s.td]}>—</Text>
                  <Text style={[s.colDes, s.td]}>Aucune pièce enregistrée</Text>
                  <Text style={[s.colQte, s.td]}>—</Text>
                </View>
              ) : (
                lignes.map((ligne, index) => (
                  <View
                    key={`${ligne.reference ?? "ligne"}-${index}`}
                    style={compact ? [s.tableLigne, s.tableLigneCompact] : s.tableLigne}
                  >
                    <Text style={[s.colRef, s.td]}>{ligne.reference || "//"}</Text>
                    <Text style={[s.colDes, s.td]}>{ligne.designation || "—"}</Text>
                    <Text style={[s.colQte, s.td]}>{ligne.quantite ?? "//"}</Text>
                  </View>
                ))
              )}
              <View style={compact ? [s.tableLigne, s.tableLigneCompact, s.dernier] : [s.tableLigne, s.dernier]}>
                <Text style={[s.colRef, s.td]}>//</Text>
                <Text style={[s.colDes, s.td]}>MAIN D&apos;ŒUVRE</Text>
                <Text style={[s.colQte, s.td]}>//</Text>
              </View>
            </View>
          </View>

          <View style={s.observation}>
            <Text style={s.observationLabel}>Observation après réparation</Text>
            <Text style={s.observationTexte}>
              {bordereau.observation || "Après réparation nous n’avons rien remarqué comme défaut."}
            </Text>
          </View>

          <Text style={s.politesse}>
            Nous restons ouverts à toutes vos préoccupations. Dans l&apos;attente d&apos;une suite
            favorable, recevez nos salutations les plus distinguées.
          </Text>

          <Text style={s.note}>
            Le client reconnaît avoir réceptionné le véhicule et les éléments listés ci-dessus en bon
            état apparent, après vérification contradictoire.
          </Text>

          <View style={s.signatures}>
            <BlocSignature titre="LE CLIENT" nom={nomClient} signature={bordereau.signatureClient} compact={compact} />
            <BlocSignature
              titre="LE VIGILE"
              nom={bordereau.livrePar || "Nom & signature"}
              signature={bordereau.signatureVigile}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
