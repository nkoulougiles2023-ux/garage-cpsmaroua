import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatMontant, formatDate } from "./shared-styles";
import { TAUX_HORAIRE_MAIN_OEUVRE } from "@/lib/constants";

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
  carteCompact: { paddingHorizontal: 7, paddingTop: 5, paddingBottom: 4 },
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
  carteTitreCompact: { fontSize: 8.2, paddingBottom: 2.5, marginBottom: 3.5 },
  ligne: { flexDirection: "row", marginBottom: 5.5, alignItems: "flex-start" },
  ligneCompact: { marginBottom: 2 },
  label: { width: 96, fontSize: 8.6, color: couleurs.gris },
  labelCompact: { width: 84, fontSize: 7.2 },
  valeur: { flex: 1, fontSize: 9.3, fontFamily: "Helvetica-Bold" },
  valeurCompact: { fontSize: 7.9 },
  sectionTitre: {
    fontSize: 10.2,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.35,
    color: VERT_CPS,
    borderBottomWidth: 0.8,
    borderBottomColor: VERT_CPS,
    paddingBottom: 4,
    marginBottom: 7,
  },
  sectionTitreCompact: { fontSize: 8.5, paddingBottom: 2.5, marginBottom: 4 },
  table: { borderWidth: 0.8, borderColor: couleurs.filet },
  thead: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 6.5,
    paddingHorizontal: 6,
  },
  theadCompact: { paddingVertical: 3.5, paddingHorizontal: 4 },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 8,
    paddingHorizontal: 6,
    minHeight: 26,
  },
  trCompact: { paddingVertical: 1, minHeight: 8.5 },
  th: { fontSize: 8.2, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 9.1, lineHeight: 1.35 },
  tdCompact: { fontSize: 6.5, lineHeight: 1.1 },
  colNum: { width: "5%" },
  colDesc: { width: "37%" },
  colSection: { width: "16%" },
  colMec: { width: "20%" },
  colStatut: { width: "22%" },
  colHeures: { width: "9%", textAlign: "right" },
  colQte: { width: "10%", textAlign: "center" },
  colPu: { width: "25%", textAlign: "right" },
  colTotal: { width: "23%", textAlign: "right" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 0.8,
    borderTopColor: couleurs.filet,
    paddingTop: 6,
    paddingBottom: 3,
  },
  totalRowCompact: { paddingTop: 2, paddingBottom: 0.5 },
  totalLabel: { fontSize: 8.9, color: couleurs.gris, paddingRight: 8 },
  totalValeur: { fontSize: 9.6, fontFamily: "Helvetica-Bold" },
  totalLabelCompact: { fontSize: 7.3 },
  totalValeurCompact: { fontSize: 7.9 },
  synthese: { flexDirection: "row", columnGap: 10 },
  syntheseCell: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  syntheseLabel: { fontSize: 8.3, textTransform: "uppercase", letterSpacing: 0.3, color: couleurs.gris, marginBottom: 4 },
  syntheseValeur: { fontSize: 15, fontFamily: "Helvetica-Bold", color: VERT_CPS },
  syntheseDetail: { fontSize: 8.5, color: couleurs.gris, marginTop: 2 },
  syntheseCellCompact: { paddingVertical: 3, paddingHorizontal: 7 },
  syntheseLabelCompact: { fontSize: 7.1, marginBottom: 2 },
  syntheseValeurCompact: { fontSize: 11 },
  syntheseDetailCompact: { fontSize: 7.2, marginTop: 1 },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
  vide: { fontSize: 8.5, color: couleurs.gris, fontStyle: "italic" },
});

export function OrPdf({ data }: { data: any }) {
  const or = data;
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const interventions = or.interventions || [];
  const picklists = or.picklists || [];
  const pannes = or.pannes || [];

  const allParts: any[] = [];
  for (const picklist of picklists) {
    for (const item of picklist.items || []) {
      allParts.push({ ...item, picklistNumero: picklist.numeroPicklist });
    }
  }

  const totalMainOeuvre = interventions.reduce(
    (sum: number, int: any) =>
      sum + Number(int.heuresTravail) * (int.tauxHoraire || TAUX_HORAIRE_MAIN_OEUVRE),
    0
  );
  const totalPieces = allParts.reduce(
    (sum: number, item: any) => sum + Number(item.quantite || 0) * Number(item.prixUnitaire || 0),
    0
  );
  const totalHeures = interventions.reduce(
    (sum: number, int: any) => sum + Number(int.heuresTravail || 0),
    0
  );

  const rowCount = pannes.length + interventions.length + allParts.length;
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
  const totalRowStyle = compact ? [s.totalRow, s.totalRowCompact] : s.totalRow;
  const totalLabelStyle = compact ? [s.totalLabel, s.totalLabelCompact] : s.totalLabel;
  const totalValeurStyle = compact ? [s.totalValeur, s.totalValeurCompact] : s.totalValeur;
  const syntheseCellStyle = compact ? [s.syntheseCell, s.syntheseCellCompact] : s.syntheseCell;
  const syntheseLabelStyle = compact ? [s.syntheseLabel, s.syntheseLabelCompact] : s.syntheseLabel;
  const syntheseValeurStyle = compact ? [s.syntheseValeur, s.syntheseValeurCompact] : s.syntheseValeur;
  const syntheseDetailStyle = compact ? [s.syntheseDetail, s.syntheseDetailCompact] : s.syntheseDetail;

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="ORDRE DE RÉPARATION"
            reference={`N° ${or.numeroOR}`}
            date={or.dateEntree ? formatDate(or.dateEntree) : null}
          />

          <View style={s.duo}>
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>Véhicule</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Matricule</Text><Text style={valeurStyle}>{vehicle.matricule || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Marque / Modèle</Text><Text style={valeurStyle}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Type</Text><Text style={valeurStyle}>{vehicle.typeVehicule || "—"}</Text></View>
              <View style={ligneDerniereStyle}><Text style={labelStyle}>N° châssis</Text><Text style={valeurStyle}>{vehicle.numeroChassis || "—"}</Text></View>
            </View>
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>Client</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Nom</Text><Text style={valeurStyle}>{[client.prenom, client.nom].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Téléphone</Text><Text style={valeurStyle}>{client.telephone || "—"}</Text></View>
              <View style={ligneDerniereStyle}><Text style={labelStyle}>Adresse</Text><Text style={valeurStyle}>{client.adresse || "—"}</Text></View>
            </View>
          </View>

          <View style={s.duo}>
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>Chauffeur</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Nom</Text><Text style={valeurStyle}>{or.chauffeurNom || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Téléphone</Text><Text style={valeurStyle}>{or.chauffeurTel || "—"}</Text></View>
              <View style={ligneDerniereStyle}><Text style={labelStyle}>Service</Text><Text style={valeurStyle}>{or.serviceDorigine || "—"}</Text></View>
            </View>
            <View style={carteStyle}>
              <Text style={carteTitreStyle}>État à l&apos;entrée</Text>
              <View style={ligneStyle}><Text style={labelStyle}>Kilométrage</Text><Text style={valeurStyle}>{or.kilometrage != null ? `${Number(or.kilometrage).toLocaleString("fr-FR")} km` : "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Carburant</Text><Text style={valeurStyle}>{or.niveauCarburant || "—"}</Text></View>
              <View style={ligneStyle}><Text style={labelStyle}>Pneus</Text><Text style={valeurStyle}>{or.niveauUsurePneus || "—"}</Text></View>
              {or.lotDeBord ? (
                <View style={ligneStyle}><Text style={labelStyle}>Lot de bord</Text><Text style={valeurStyle}>{or.lotDeBord}</Text></View>
              ) : null}
              {or.prochaineVidange ? (
                <View style={ligneStyle}><Text style={labelStyle}>Prochaine vidange</Text><Text style={valeurStyle}>{or.prochaineVidange}</Text></View>
              ) : null}
              <View style={ligneDerniereStyle}><Text style={labelStyle}>Date d&apos;entrée</Text><Text style={valeurStyle}>{or.dateEntree ? formatDate(or.dateEntree) : "—"}</Text></View>
            </View>
          </View>

          {pannes.length > 0 ? (
            <View>
              <Text style={sectionTitreStyle}>Pannes signalées</Text>
              <View style={s.table}>
                <View style={theadStyle}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, s.colDesc]}>Description</Text>
                  <Text style={[s.th, s.colSection]}>Section</Text>
                  <Text style={[s.th, s.colMec]}>Mécanicien</Text>
                  <Text style={[s.th, s.colStatut]}>Statut</Text>
                </View>
                {pannes.map((panne: any, index: number) => (
                  <View key={panne.id ?? index} style={styleTr} wrap={false}>
                    <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                    <Text style={tdStyle(s.colDesc)}>{panne.description || "—"}</Text>
                    <Text style={tdStyle(s.colSection)}>{panne.section || "—"}</Text>
                    <Text style={tdStyle(s.colMec)}>{panne.mecanicienNom || "—"}</Text>
                    <Text style={tdStyle(s.colStatut)}>{panne.statut || "—"}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {interventions.length > 0 ? (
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
                {interventions.map((int: any, index: number) => (
                  <View key={int.id ?? index} style={styleTr} wrap={false}>
                    <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                    <Text style={tdStyle(s.colDesc)}>{int.description || "—"}</Text>
                    <Text style={tdStyle(s.colMec)}>{int.mecanicienNom || "—"}</Text>
                    <Text style={tdStyle(s.colHeures)}>{Number(int.heuresTravail) || 0} h</Text>
                    <Text style={tdStyle(s.colStatut)}>{int.statut || "—"}</Text>
                  </View>
                ))}
              </View>
              <View style={totalRowStyle}>
                <Text style={totalLabelStyle}>
                  Total main d&apos;œuvre ({formatMontant(TAUX_HORAIRE_MAIN_OEUVRE)}/h)
                </Text>
                <Text style={totalValeurStyle}>{formatMontant(totalMainOeuvre)}</Text>
              </View>
            </View>
          ) : null}

          {allParts.length > 0 ? (
            <View>
              <Text style={sectionTitreStyle}>Pièces (picklists)</Text>
              <View style={s.table}>
                <View style={theadStyle}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, s.colDesc]}>Désignation</Text>
                  <Text style={[s.th, s.colQte]}>Qté</Text>
                  <Text style={[s.th, s.colPu]}>Prix unitaire</Text>
                  <Text style={[s.th, s.colTotal]}>Total</Text>
                </View>
                {allParts.map((item: any, index: number) => (
                  <View key={`${item.id}-${index}`} style={styleTr} wrap={false}>
                    <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                    <Text style={tdStyle(s.colDesc)}>{item.piece?.designation || "—"}</Text>
                    <Text style={tdStyle(s.colQte)}>{item.quantite}</Text>
                    <Text style={tdStyle(s.colPu)}>{formatMontant(item.prixUnitaire)}</Text>
                    <Text style={tdStyle(s.colTotal)}>{formatMontant(item.quantite * item.prixUnitaire)}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {rowCount === 0 ? (
            <Text style={s.vide}>Aucune panne, intervention ou pièce enregistrée pour ce dossier.</Text>
          ) : null}

          {!compact ? (
            <View style={s.synthese}>
              <View style={syntheseCellStyle}>
                <Text style={syntheseLabelStyle}>Pannes signalées</Text>
                <Text style={syntheseValeurStyle}>{pannes.length}</Text>
              </View>
              <View style={syntheseCellStyle}>
                <Text style={syntheseLabelStyle}>Interventions</Text>
                <Text style={syntheseValeurStyle}>{interventions.length}</Text>
                <Text style={syntheseDetailStyle}>{totalHeures} h de main d&apos;œuvre</Text>
              </View>
              <View style={syntheseCellStyle}>
                <Text style={syntheseLabelStyle}>Pièces</Text>
                <Text style={syntheseValeurStyle}>{allParts.length}</Text>
                <Text style={syntheseDetailStyle}>{formatMontant(totalPieces)}</Text>
              </View>
            </View>
          ) : null}

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="SIGNATURE CHAUFFEUR"
              nom={or.chauffeurNom || "Nom & signature"}
              signature={or.signatureChauffeur}
              compact={compact}
            />
            <BlocSignature
              titre="SIGNATURE CONTRÔLEUR"
              nom="Le Contrôleur"
              signature={or.signatureControleur}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
