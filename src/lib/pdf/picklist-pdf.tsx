import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatMontant, formatDate } from "./shared-styles";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  carte: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 10,
    paddingTop: 7,
    paddingBottom: 6,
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
    marginBottom: 5,
  },
  infoGrille: { flexDirection: "row", columnGap: 22 },
  infoCol: { flex: 1 },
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
  trTache: { backgroundColor: "#f7f7f5" },
  trCompact: { paddingVertical: 3.5, minHeight: 16 },
  th: { fontSize: 7.8, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 8.6, lineHeight: 1.3 },
  tdTache: { fontSize: 8.2, fontStyle: "italic", color: "#333333" },
  tdCompact: { fontSize: 7.8 },
  colNum: { width: "5%" },
  colDes: { width: "43%" },
  colQte: { width: "12%", textAlign: "center" },
  colPu: { width: "19%", textAlign: "right" },
  colTot: { width: "21%", textAlign: "right" },
  totaux: {
    alignSelf: "flex-end",
    width: 280,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
  },
  totalLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4.5,
    paddingHorizontal: 8,
    borderBottomWidth: 0.4,
    borderBottomColor: "#bbbbbb",
  },
  totalLabel: { fontSize: 8.4, color: couleurs.gris },
  totalValeur: { fontSize: 8.8, fontFamily: "Helvetica-Bold" },
  totalFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: VERT_CPS,
  },
  totalFinalLabel: { fontSize: 8.8, fontFamily: "Helvetica-Bold", color: "#ffffff", letterSpacing: 0.3 },
  totalFinalValeur: { fontSize: 10.2, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
  vide: { fontSize: 8.5, color: couleurs.gris, fontStyle: "italic" },
});

const STATUTS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  APPROUVE_ADMIN: "Approuvé admin",
  SIGNE: "Signé",
  DELIVRE: "Livré",
};

export function PicklistPdf({ data }: { data: any }) {
  const picklist = data;
  const or = picklist.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const items = Array.isArray(picklist.items) ? picklist.items : [];
  const rowCount = items.reduce((sum: number, item: any) => sum + 1 + (item.tache ? 1 : 0), 0);
  const compact = rowCount > 9;
  const styleTr = compact ? [s.tr, s.trCompact] : [s.tr];
  const styleTrTache = compact ? [s.tr, s.trCompact, s.trTache] : [s.tr, s.trTache];
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="BON DE SORTIE PIÈCES (PICKLIST)"
            reference={`N° ${picklist.numeroPicklist} · Dossier ${or.numeroOR ?? "—"}`}
            date={picklist.createdAt ? formatDate(picklist.createdAt) : null}
          />

          <View style={s.carte}>
            <Text style={s.carteTitre}>Références du picklist</Text>
            <View style={s.infoGrille}>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Ordre de réparation</Text><Text style={s.valeur}>{or.numeroOR || "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Véhicule</Text><Text style={s.valeur}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"} — {vehicle.matricule || "—"}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Mécanicien</Text><Text style={s.valeur}>{picklist.mecanicienNom || "—"}</Text></View>
              </View>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Statut</Text><Text style={s.valeur}>{STATUTS[picklist.statut as string] ?? picklist.statut ?? "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Date</Text><Text style={s.valeur}>{picklist.createdAt ? formatDate(picklist.createdAt) : "—"}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Taux horaire</Text><Text style={s.valeur}>{formatMontant(picklist.tauxHoraire || 0)}/h</Text></View>
              </View>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Pièces demandées et main d&apos;œuvre</Text>
            <View style={s.table}>
              <View style={s.thead}>
                <Text style={[s.th, s.colNum]}>#</Text>
                <Text style={[s.th, s.colDes]}>Désignation / tâche associée</Text>
                <Text style={[s.th, s.colQte]}>Qté / heures</Text>
                <Text style={[s.th, s.colPu]}>Prix unitaire</Text>
                <Text style={[s.th, s.colTot]}>Total</Text>
              </View>
              {items.length === 0 ? (
                <View style={s.tr}><Text style={[s.td, { color: couleurs.gris }]}>Aucune pièce demandée.</Text></View>
              ) : (
                items.map((item: any, index: number) => {
                  const ligneMO = Number(item.heuresMainOeuvre || 0) * Number(picklist.tauxHoraire || 0);
                  const lignePieces = Number(item.prixUnitaire) * Number(item.quantite);
                  return (
                    <React.Fragment key={item.id ?? index}>
                      <View style={styleTr} wrap={false}>
                        <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                        <Text style={tdStyle(s.colDes)}>{item.piece?.designation || "—"}</Text>
                        <Text style={tdStyle(s.colQte)}>{item.quantite}</Text>
                        <Text style={tdStyle(s.colPu)}>{formatMontant(item.prixUnitaire)}</Text>
                        <Text style={tdStyle(s.colTot)}>{formatMontant(lignePieces)}</Text>
                      </View>
                      {item.tache ? (
                        <View style={styleTrTache} wrap={false}>
                          <Text style={tdStyle(s.colNum)}></Text>
                          <Text style={tdStyle(s.tdTache, s.colDes)}>
                            ↳ {item.tache.description}
                            {item.tache.categorie ? ` (${item.tache.categorie})` : ""}
                          </Text>
                          <Text style={tdStyle(s.tdTache, s.colQte)}>{Number(item.heuresMainOeuvre || 0)} h</Text>
                          <Text style={tdStyle(s.tdTache, s.colPu)}>{formatMontant(picklist.tauxHoraire || 0)}/h</Text>
                          <Text style={tdStyle(s.tdTache, s.colTot)}>{formatMontant(ligneMO)}</Text>
                        </View>
                      ) : null}
                    </React.Fragment>
                  );
                })
              )}
            </View>
          </View>

          <View style={s.totaux}>
            <View style={s.totalLigne}>
              <Text style={s.totalLabel}>Total pièces</Text>
              <Text style={s.totalValeur}>{formatMontant(picklist.montantPieces ?? picklist.montantTotal)}</Text>
            </View>
            <View style={s.totalLigne}>
              <Text style={s.totalLabel}>Main d&apos;œuvre ({formatMontant(picklist.tauxHoraire || 0)}/h)</Text>
              <Text style={s.totalValeur}>{formatMontant(picklist.montantMainOeuvre ?? 0)}</Text>
            </View>
            <View style={s.totalFinal}>
              <Text style={s.totalFinalLabel}>TOTAL GÉNÉRAL</Text>
              <Text style={s.totalFinalValeur}>{formatMontant(picklist.montantTotal)}</Text>
            </View>
          </View>

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="SIGNATURE CHAUFFEUR"
              nom={or.chauffeurNom || "Nom & signature"}
              signature={or.signatureChauffeur}
              largeur={158}
              compact={compact}
            />
            <BlocSignature
              titre="SIGNATURE CONTRÔLEUR"
              nom="Le Contrôleur"
              signature={picklist.signatureControleur}
              largeur={158}
              compact={compact}
            />
            <BlocSignature
              titre="SIGNATURE ADMIN"
              nom="L'Administrateur"
              signature={picklist.signatureAdmin}
              largeur={158}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
