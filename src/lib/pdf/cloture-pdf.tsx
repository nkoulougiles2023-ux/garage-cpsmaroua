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
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 9,
  },
  carteCompact: { paddingHorizontal: 9, paddingTop: 7, paddingBottom: 6 },
  carteTitre: {
    fontSize: 9.6,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: VERT_CPS,
    borderBottomWidth: 0.6,
    borderBottomColor: "#b8b5ac",
    paddingBottom: 3,
    marginBottom: 7,
  },
  carteTitreCompact: { fontSize: 8.8, paddingBottom: 2.5, marginBottom: 4 },
  ligne: { flexDirection: "row", marginBottom: 6, alignItems: "flex-start" },
  ligneCompact: { marginBottom: 3.5 },
  label: { width: 104, fontSize: 8.7, color: couleurs.gris },
  labelCompact: { fontSize: 7.9 },
  valeur: { flex: 1, fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  valeurCompact: { fontSize: 8.5 },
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
  sectionTitreCompact: { fontSize: 9.1, paddingBottom: 3, marginBottom: 5 },
  table: { borderWidth: 0.8, borderColor: couleurs.filet },
  thead: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  theadCompact: { paddingVertical: 4.5 },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 9,
    paddingHorizontal: 6,
    minHeight: 28,
  },
  trCompact: { paddingVertical: 1.8, minHeight: 12 },
  th: { fontSize: 8.4, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 9.4, lineHeight: 1.35 },
  tdCompact: { fontSize: 7.2 },
  colNum: { width: "5%" },
  colDesc: { width: "41%" },
  colMec: { width: "20%" },
  colHeures: { width: "10%", textAlign: "center" },
  colStatut: { width: "24%" },
  colQte: { width: "12%", textAlign: "center" },
  colPu: { width: "20%", textAlign: "right" },
  colTot: { width: "22%", textAlign: "right" },
  synthese: { flexDirection: "row", columnGap: 10 },
  syntheseCell: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  syntheseCellCompact: { paddingVertical: 7, paddingHorizontal: 8 },
  syntheseLabel: { fontSize: 8.4, textTransform: "uppercase", letterSpacing: 0.3, color: couleurs.gris, marginBottom: 4 },
  syntheseValeur: { fontSize: 16, fontFamily: "Helvetica-Bold", color: VERT_CPS },
  syntheseLabelCompact: { fontSize: 7.4, marginBottom: 2 },
  syntheseValeurCompact: { fontSize: 12 },
  note: {
    fontSize: 9.3,
    lineHeight: 1.55,
    color: "#333333",
    borderLeftWidth: 2,
    borderLeftColor: VERT_CPS,
    paddingLeft: 9,
    paddingVertical: 2,
  },
  noteCompact: { fontSize: 8.3, lineHeight: 1.42 },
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
  const carteStyle = compact ? [s.carte, s.carteCompact] : s.carte;
  const carteTitreStyle = compact ? [s.carteTitre, s.carteTitreCompact] : s.carteTitre;
  const ligneStyle = compact ? [s.ligne, s.ligneCompact] : s.ligne;
  const ligneDerniereStyle = compact
    ? [s.ligne, s.ligneCompact, { marginBottom: 0 }]
    : [s.ligne, { marginBottom: 0 }];
  const labelStyle = compact ? [s.label, s.labelCompact] : s.label;
  const valeurStyle = compact ? [s.valeur, s.valeurCompact] : s.valeur;
  const sectionTitreStyle = compact ? [s.sectionTitre, s.sectionTitreCompact] : s.sectionTitre;
  const theadStyle = compact ? [s.thead, s.theadCompact] : s.thead;
  const syntheseCellStyle = compact ? [s.syntheseCell, s.syntheseCellCompact] : s.syntheseCell;
  const syntheseLabelStyle = compact ? [s.syntheseLabel, s.syntheseLabelCompact] : s.syntheseLabel;
  const syntheseValeurStyle = compact ? [s.syntheseValeur, s.syntheseValeurCompact] : s.syntheseValeur;
  const noteStyle = compact ? [s.note, s.noteCompact] : s.note;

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
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>Références</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Ordre de réparation</Text><Text style={valeurStyle}>{or.numeroOR || "—"}</Text></View>
              <View style={ligneDerniereStyle}><Text style={labelStyle}>Date de clôture</Text><Text style={valeurStyle}>{cloture.dateGeneration ? formatDate(cloture.dateGeneration) : "—"}</Text></View>
            </View>
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>Véhicule</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Matricule</Text><Text style={valeurStyle}>{vehicle.matricule || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Marque / Modèle</Text><Text style={valeurStyle}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={ligneDerniereStyle}><Text style={labelStyle}>Type</Text><Text style={valeurStyle}>{vehicle.typeVehicule || "—"}</Text></View>
            </View>
          </View>

          {Object.entries(interventionsBySection).map(([section, sectionInterventions]) => (
            <View key={section}>
              <Text style={sectionTitreStyle}>Interventions — {section.replace(/_/g, " ")}</Text>
              <View style={s.table}>
                <View style={theadStyle}>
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
          {Object.keys(interventionsBySection).length === 0 ? (
            <View>
              <Text style={sectionTitreStyle}>Interventions</Text>
              <View style={s.table}>
                <View style={theadStyle}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, s.colDesc]}>Description</Text>
                  <Text style={[s.th, s.colMec]}>Mécanicien</Text>
                  <Text style={[s.th, s.colHeures]}>Heures</Text>
                  <Text style={[s.th, s.colStatut]}>Statut</Text>
                </View>
                <View style={styleTr}>
                  <Text style={tdStyle({ flex: 1, color: couleurs.gris, fontStyle: "italic" })}>
                    Aucune intervention enregistrée pour cette clôture.
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          <View>
            <Text style={sectionTitreStyle}>Pièces utilisées</Text>
            {allParts.length === 0 ? (
              <Text style={s.vide}>Aucune pièce enregistrée pour cette clôture.</Text>
            ) : (
              <View style={s.table}>
                <View style={theadStyle}>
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
            <View style={syntheseCellStyle}>
              <Text style={syntheseLabelStyle}>Interventions</Text>
              <Text style={syntheseValeurStyle}>{interventions.length}</Text>
            </View>
            <View style={syntheseCellStyle}>
              <Text style={syntheseLabelStyle}>Pièces utilisées</Text>
              <Text style={syntheseValeurStyle}>{allParts.length}</Text>
            </View>
            <View style={syntheseCellStyle}>
              <Text style={syntheseLabelStyle}>Total des pièces</Text>
              <Text style={syntheseValeurStyle}>{formatMontant(totalPieces)}</Text>
            </View>
          </View>

          <Text style={noteStyle}>
            La présente fiche clôture le dossier {or.numeroOR ?? "—"} à la date du{" "}
            {cloture.dateGeneration ? formatDate(cloture.dateGeneration) : "—"} et récapitule les
            interventions et les pièces enregistrées pour ce dossier.
          </Text>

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
