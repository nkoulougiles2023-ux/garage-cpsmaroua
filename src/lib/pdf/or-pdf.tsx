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
  ligne: { flexDirection: "row", marginBottom: 3.5, alignItems: "flex-start" },
  label: { width: 92, fontSize: 7.8, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 8.5, fontFamily: "Helvetica-Bold" },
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
    paddingVertical: 4.5,
    paddingHorizontal: 5,
  },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 5,
    paddingHorizontal: 5,
    minHeight: 20,
  },
  trCompact: { paddingVertical: 3, minHeight: 15 },
  th: { fontSize: 7.6, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 8.3, lineHeight: 1.3 },
  tdCompact: { fontSize: 7.7 },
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
    paddingTop: 4,
    paddingBottom: 2,
  },
  totalLabel: { fontSize: 8.3, color: couleurs.gris, paddingRight: 8 },
  totalValeur: { fontSize: 8.8, fontFamily: "Helvetica-Bold" },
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

  const rowCount = pannes.length + interventions.length + allParts.length;
  const compact = rowCount > 10;
  const styleTr = compact ? [s.tr, s.trCompact] : [s.tr];
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];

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
            <View style={s.carte}>
              <Text style={s.carteTitre}>Véhicule</Text>
              <View style={s.ligne}><Text style={s.label}>Matricule</Text><Text style={s.valeur}>{vehicle.matricule || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Marque / Modèle</Text><Text style={s.valeur}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Type</Text><Text style={s.valeur}>{vehicle.typeVehicule || "—"}</Text></View>
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>N° châssis</Text><Text style={s.valeur}>{vehicle.numeroChassis || "—"}</Text></View>
            </View>
            <View style={s.carte}>
              <Text style={s.carteTitre}>Client</Text>
              <View style={s.ligne}><Text style={s.label}>Nom</Text><Text style={s.valeur}>{[client.prenom, client.nom].filter(Boolean).join(" ") || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Téléphone</Text><Text style={s.valeur}>{client.telephone || "—"}</Text></View>
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Adresse</Text><Text style={s.valeur}>{client.adresse || "—"}</Text></View>
            </View>
          </View>

          <View style={s.duo}>
            <View style={s.carte}>
              <Text style={s.carteTitre}>Chauffeur</Text>
              <View style={s.ligne}><Text style={s.label}>Nom</Text><Text style={s.valeur}>{or.chauffeurNom || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Téléphone</Text><Text style={s.valeur}>{or.chauffeurTel || "—"}</Text></View>
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Service</Text><Text style={s.valeur}>{or.serviceDorigine || "—"}</Text></View>
            </View>
            <View style={s.carte}>
              <Text style={s.carteTitre}>État à l&apos;entrée</Text>
              <View style={s.ligne}><Text style={s.label}>Kilométrage</Text><Text style={s.valeur}>{or.kilometrage != null ? `${Number(or.kilometrage).toLocaleString("fr-FR")} km` : "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Carburant</Text><Text style={s.valeur}>{or.niveauCarburant || "—"}</Text></View>
              <View style={s.ligne}><Text style={s.label}>Pneus</Text><Text style={s.valeur}>{or.niveauUsurePneus || "—"}</Text></View>
              {or.lotDeBord ? (
                <View style={s.ligne}><Text style={s.label}>Lot de bord</Text><Text style={s.valeur}>{or.lotDeBord}</Text></View>
              ) : null}
              {or.prochaineVidange ? (
                <View style={s.ligne}><Text style={s.label}>Prochaine vidange</Text><Text style={s.valeur}>{or.prochaineVidange}</Text></View>
              ) : null}
              <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Date d&apos;entrée</Text><Text style={s.valeur}>{or.dateEntree ? formatDate(or.dateEntree) : "—"}</Text></View>
            </View>
          </View>

          {pannes.length > 0 ? (
            <View>
              <Text style={s.sectionTitre}>Pannes signalées</Text>
              <View style={s.table}>
                <View style={s.thead}>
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
              <Text style={s.sectionTitre}>Interventions</Text>
              <View style={s.table}>
                <View style={s.thead}>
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
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>
                  Total main d&apos;œuvre ({formatMontant(TAUX_HORAIRE_MAIN_OEUVRE)}/h)
                </Text>
                <Text style={s.totalValeur}>{formatMontant(totalMainOeuvre)}</Text>
              </View>
            </View>
          ) : null}

          {allParts.length > 0 ? (
            <View>
              <Text style={s.sectionTitre}>Pièces (picklists)</Text>
              <View style={s.table}>
                <View style={s.thead}>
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
