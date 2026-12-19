import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatDate, formatMontant } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";
import { calculerFacture } from "@/lib/utils/facture-calcul";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  paragraphe: { fontSize: 10, lineHeight: 1.7, textAlign: "justify" },
  paragrapheCompact: { fontSize: 9.2, lineHeight: 1.55 },
  carte: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 9,
    backgroundColor: "#fafaf8",
  },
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
  infoGrille: { flexDirection: "row", columnGap: 24 },
  infoCol: { flex: 1 },
  ligne: { flexDirection: "row", marginBottom: 6, alignItems: "flex-start" },
  label: { width: 112, fontSize: 8.7, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 9.4, fontFamily: "Helvetica-Bold" },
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
  table: { borderWidth: 0.8, borderColor: couleurs.filet },
  thead: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 9,
    paddingHorizontal: 6,
    minHeight: 28,
  },
  trCompact: { paddingVertical: 2, minHeight: 12 },
  th: { fontSize: 8.4, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 9.4, lineHeight: 1.35 },
  tdCompact: { fontSize: 7.4 },
  colNum: { width: "6%" },
  colDes: { width: "48%" },
  colQte: { width: "11%", textAlign: "center" },
  colPu: { width: "17%", textAlign: "right" },
  colTot: { width: "18%", textAlign: "right" },
  totaux: {
    alignSelf: "flex-end",
    width: 300,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
  },
  totalLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 0.4,
    borderBottomColor: "#bbbbbb",
  },
  totalLigneForte: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: VERT_CPS,
  },
  totalLigneCompact: { paddingVertical: 4 },
  totalLigneForteCompact: { paddingVertical: 4 },
  totalLabel: { fontSize: 9.2, color: couleurs.gris },
  totalValeur: { fontSize: 9.8, fontFamily: "Helvetica-Bold" },
  totalLabelForte: { fontSize: 9.2, fontFamily: "Helvetica-Bold", color: "#ffffff", letterSpacing: 0.25 },
  totalValeurForte: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  signature: { alignItems: "flex-end" },
  montant: { fontFamily: "Helvetica-Bold" },
});

export function AttestationPdf({ data }: { data: any }) {
  const facture = data;
  const or = facture.ordreReparation;
  const client = facture.client ?? {};
  const vehicle = or?.vehicle;
  const picklists = or?.picklists ?? [];

  const pieces: any[] = [];
  for (const pk of picklists) {
    for (const item of pk.items ?? []) pieces.push(item);
  }

  const calcul = calculerFacture({
    formule: client.formuleFacturation,
    montantTotal: facture.montantTotal,
    tvaPourcent: client.tvaPourcent,
    retenuePourcent: client.retenuePourcent,
    libelleRetenue: client.libelleRetenue,
  });
  const netAPayer = calcul.netAPayer;
  const nomClient = `${client.prenom ?? ""} ${client.nom ?? ""}`.trim();
  const compact = pieces.length > 5;
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="ATTESTATION DE SERVICES FAITS"
            reference={`Référence facture N° ${facture.numeroFacture}`}
            date={facture.dateEmission ? formatDate(facture.dateEmission) : null}
          />

          <Text style={compact ? [s.paragraphe, s.paragrapheCompact] : s.paragraphe}>
            Nous, <Text style={{ fontFamily: "Helvetica-Bold" }}>GARAGES CPS MAROUA</Text> — Centre
            Polytechnique du Sahel (Sarl), BP 313 Maroua, face Stade Municipal, immatriculée sous le
            RC/MVR/18/B/063 — attestons par la présente que la société / le client{" "}
            <Text style={{ fontFamily: "Helvetica-Bold" }}>{nomClient}</Text>
            {client.telephone ? `, contact ${client.telephone},` : ""} a fait effectuer dans nos
            ateliers les prestations suivantes :
          </Text>

          <View style={s.carte}>
            <Text style={s.carteTitre}>Véhicule et intervention</Text>
            <View style={s.infoGrille}>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Client</Text><Text style={s.valeur}>{nomClient}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Téléphone</Text><Text style={s.valeur}>{client.telephone || "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Véhicule</Text><Text style={s.valeur}>{vehicle ? `${vehicle.marque} ${vehicle.modele}` : "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Immatriculation</Text><Text style={s.valeur}>{vehicle?.matricule ?? "—"}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Ordre de réparation</Text><Text style={s.valeur}>{or?.numeroOR ?? "—"}</Text></View>
              </View>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Date d&apos;entrée</Text><Text style={s.valeur}>{or?.dateEntree ? formatDate(or.dateEntree) : "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Date de sortie</Text><Text style={s.valeur}>{or?.dateSortie ? formatDate(or.dateSortie) : "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Référence facture</Text><Text style={s.valeur}>{facture.numeroFacture}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Date de facture</Text><Text style={s.valeur}>{facture.dateEmission ? formatDate(facture.dateEmission) : "—"}</Text></View>
              </View>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Détail des prestations et pièces fournies</Text>
            <View style={s.table}>
              <View style={s.thead}>
                <Text style={[s.th, s.colNum]}>#</Text>
                <Text style={[s.th, s.colDes]}>Désignation</Text>
                <Text style={[s.th, s.colQte]}>Quantité</Text>
                <Text style={[s.th, s.colPu]}>Prix unitaire</Text>
                <Text style={[s.th, s.colTot]}>Total</Text>
              </View>
              {pieces.map((item, index) => (
                <View key={`att-${item.id}-${index}`} style={compact ? [s.tr, s.trCompact] : s.tr} wrap={false}>
                  <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                  <Text style={tdStyle(s.colDes)}>{item.piece?.designation || "—"}</Text>
                  <Text style={tdStyle(s.colQte)}>{item.quantite}</Text>
                  <Text style={tdStyle(s.colPu)}>{formatMontant(item.prixUnitaire)}</Text>
                  <Text style={tdStyle(s.colTot)}>{formatMontant(Number(item.quantite) * Number(item.prixUnitaire))}</Text>
                </View>
              ))}
              <View style={compact ? [s.tr, s.trCompact] : s.tr} wrap={false}>
                <Text style={tdStyle(s.colNum)}></Text>
                <Text style={tdStyle(s.colDes)}>Main-d&apos;œuvre</Text>
                <Text style={tdStyle(s.colQte)}></Text>
                <Text style={tdStyle(s.colPu)}></Text>
                <Text style={tdStyle(s.colTot)}>{formatMontant(facture.montantMainOeuvre)}</Text>
              </View>
            </View>
          </View>

          <View style={s.totaux}>
            {calcul.lignes.map((ligne, index) => (
              <View
                key={`att-ligne-${index}`}
                style={
                  ligne.forte
                    ? compact
                      ? [s.totalLigneForte, s.totalLigneForteCompact]
                      : s.totalLigneForte
                    : compact
                      ? [s.totalLigne, s.totalLigneCompact]
                      : s.totalLigne
                }
              >
                <Text style={ligne.forte ? s.totalLabelForte : s.totalLabel}>{ligne.label}</Text>
                <Text style={ligne.forte ? s.totalValeurForte : s.totalValeur}>
                  {ligne.negatif ? "- " : ""}
                  {formatMontant(ligne.montant)}
                </Text>
              </View>
            ))}
          </View>

          <View>
            <Text style={compact ? [s.paragraphe, s.paragrapheCompact] : s.paragraphe}>
              Arrêtée la présente attestation à la somme de{" "}
              <Text style={s.montant}>{montantEnLettres(netAPayer)}</Text>.
            </Text>
            <Text style={[s.paragraphe, compact ? s.paragrapheCompact : {}, { marginTop: 5 }]}>
              La présente attestation est délivrée à l&apos;intéressé(e) pour servir et valoir ce que de
              droit.
            </Text>
          </View>

          <View style={s.signature} wrap={false}>
            <BlocSignature
              titre="LE DIRECTEUR — GARAGES CPS MAROUA"
              nom="GARAGES CPS MAROUA"
              signature={or?.ficheCloture?.signatureAdmin}
              largeur={230}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
