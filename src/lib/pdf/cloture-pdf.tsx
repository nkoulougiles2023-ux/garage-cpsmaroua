import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatMontant, formatDate } from "./shared-styles";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  duo: { flexDirection: "row", columnGap: 10 },
  carte: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 9,
    paddingTop: 6,
    paddingBottom: 5,
  },
  carteTitre: {
    fontSize: 8.8,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: VERT_CPS,
    borderBottomWidth: 0.6,
    borderBottomColor: "#b8b5ac",
    paddingBottom: 2.5,
    marginBottom: 4,
  },
  ligne: { flexDirection: "row", marginBottom: 4, alignItems: "flex-start" },
  label: { width: 100, fontSize: 7.8, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 8.6, fontFamily: "Helvetica-Bold" },
  sectionTitre: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.35,
    color: VERT_CPS,
    borderBottomWidth: 0.8,
    borderBottomColor: VERT_CPS,
    paddingBottom: 3,
    marginBottom: 5,
  },
  table: { borderWidth: 0.8, borderColor: couleurs.filet },
  thead: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 6,
    paddingHorizontal: 5,
    minHeight: 22,
  },
  trCompact: { paddingVertical: 3.5, minHeight: 16 },
  th: { fontSize: 7.8, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 8.6, lineHeight: 1.3 },
  tdCompact: { fontSize: 7.8 },
  colNum: { width: "5%" },
  colDesc: { width: "41%" },
  colMec: { width: "20%" },
  colHeures: { width: "10%", textAlign: "center" },
  colStatut: { width: "24%" },
  colQte: { width: "12%", textAlign: "center" },
  colPu: { width: "20%", textAlign: "right" },
  colTot: { width: "22%", textAlign: "right" },
  synthese: { flexDirection: "row", columnGap: 8 },
  syntheseCell: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  syntheseLabel: { fontSize: 7.4, textTransform: "uppercase", letterSpacing: 0.3, color: couleurs.gris, marginBottom: 3 },
  syntheseValeur: { fontSize: 12, fontFamily: "Helvetica-Bold", color: VERT_CPS },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
  vide: { fontSize: 8.5, color: couleurs.gris, fontStyle: "italic" },
});

export function CloturePdf({ data }: { data: any }) {
  const cloture = data;
  const or = cloture.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const interventions = or.interventions || [];
  const picklists = or.picklists || [];

  const interventionsBySection: Record<string, any[]> = {};
  for (const intervention of interventions) {
    const section = intervention.section || "AUTRE";
    if (!interventionsBySection[section]) interventionsBySection[section] = [];
    interventionsBySection[section].push(intervention);
  }

  const allParts: any[] = [];
  for (const picklist of picklists) {
    for (const item of picklist.items || []) allParts.push(item);
  }

  const totalPieces = allParts.reduce(
    (sum: number, item: any) => sum + Number(item.quantite || 0) * Number(item.prixUnitaire || 0),
    0
  );
  const rowCount = interventions.length + allParts.length;
  const compact = rowCount > 10;
  const styleTr = compact ? [s.tr, s.trCompact] : [s.tr];
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="FICHE DE CLÔTURE"
            reference={`N° ${cloture.numeroCloture} · Dossier ${or.numeroOR ?? "—"}`}
            date={cloture.dateGeneration ? formatDate(cloture.dateGeneration) : null}
          />

          <View style={s.duo}>
            <View style={s.carte}>
              <Text style={s.carteTitre}>Références</Text>
              <View style={s.ligne}><Text style={s.label}>Ordre de réparation</Text><Text style={s.valeur}>{or.numeroOR || "—"}</Text></View>
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Date de clôture</Text><Text style={s.valeur}>{cloture.dateGeneration ? formatDate(cloture.dateGeneration) : "—"}</Text></View>
            </View>
            <View style={s.carte}>
              <Text style={s.carteTitre}>Véhicule</Text>
              <View style={s.ligne}><Text style={s.label}>Matricule</Text><Text style={s.valeur}>{vehicle.matricule || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Marque / Modèle</Text><Text style={s.valeur}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Type</Text><Text style={s.valeur}>{vehicle.typeVehicule || "—"}</Text></View>
            </View>
          </View>

          {Object.entries(interventionsBySection).map(([section, sectionInterventions]) => (
            <View key={section}>
              <Text style={s.sectionTitre}>Interventions — {section.replace(/_/g, " ")}</Text>
              <View style={s.table}>
                <View style={s.thead}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, s.colDesc]}>Description</Text>
                  <Text style={[s.th, s.colMec]}>Mécanicien</Text>
                  <Text style={[s.th, s.colHeures]}>Heures</Text>
                  <Text style={[s.th, s.colStatut]}>Statut</Text>
                </View>
                {sectionInterventions.map((intervention: any, index: number) => (
                  <View key={intervention.id ?? index} style={styleTr} wrap={false}>
                    <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                    <Text style={tdStyle(s.colDesc)}>{intervention.description || "—"}</Text>
                    <Text style={tdStyle(s.colMec)}>{intervention.mecanicienNom || "—"}</Text>
                    <Text style={tdStyle(s.colHeures)}>{Number(intervention.heuresTravail) || 0} h</Text>
                    <Text style={tdStyle(s.colStatut)}>{intervention.statut || "—"}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          <View>
            <Text style={s.sectionTitre}>Pièces utilisées</Text>
            {allParts.length === 0 ? (
              <Text style={s.vide}>Aucune pièce enregistrée pour cette clôture.</Text>
            ) : (
              <View style={s.table}>
                <View style={s.thead}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, s.colDesc]}>Désignation</Text>
                  <Text style={[s.th, s.colQte]}>Quantité</Text>
                  <Text style={[s.th, s.colPu]}>Prix unitaire</Text>
                  <Text style={[s.th, s.colTot]}>Total</Text>
                </View>
                {allParts.map((item: any, index: number) => (
                  <View key={`${item.id}-${index}`} style={styleTr} wrap={false}>
                    <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                    <Text style={tdStyle(s.colDesc)}>{item.piece?.designation || "—"}</Text>
                    <Text style={tdStyle(s.colQte)}>{item.quantite}</Text>
                    <Text style={tdStyle(s.colPu)}>{formatMontant(item.prixUnitaire)}</Text>
                    <Text style={tdStyle(s.colTot)}>{formatMontant(Number(item.quantite) * Number(item.prixUnitaire))}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={s.synthese}>
            <View style={s.syntheseCell}>
              <Text style={s.syntheseLabel}>Interventions</Text>
              <Text style={s.syntheseValeur}>{interventions.length}</Text>
            </View>
            <View style={s.syntheseCell}>
              <Text style={s.syntheseLabel}>Pièces utilisées</Text>
              <Text style={s.syntheseValeur}>{allParts.length}</Text>
            </View>
            <View style={s.syntheseCell}>
              <Text style={s.syntheseLabel}>Total des pièces</Text>
              <Text style={s.syntheseValeur}>{formatMontant(totalPieces)}</Text>
            </View>
          </View>

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="SIGNATURE CONTRÔLEUR"
              nom="Le Contrôleur"
              signature={cloture.signatureControleur}
              compact={compact}
            />
            <BlocSignature
              titre="SIGNATURE ADMIN"
              nom="L'Administrateur"
              signature={cloture.signatureAdmin}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
