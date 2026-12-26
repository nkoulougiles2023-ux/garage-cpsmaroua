import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

/**
 * Modèle unique devis / facture / proforma.
 *
 * Le devis et la facture partagent exactement la même mise en page et les mêmes
 * informations. Seul le titre change (`DEVIS`, `FACTURE`, `FACTURE PROFORMA`)
 * ainsi que les dates propres au document (validité / échéance).
 */

export type ModeDocumentCommercial = "DEVIS" | "FACTURE" | "PROFORMA";

export interface LigneDocumentCommercial {
  designation: string;
  reference?: string | null;
  quantite: number;
  unite?: string | null;
  prixUnitaire: number;
  montant: number;
}

export interface DocumentCommercialData {
  mode: ModeDocumentCommercial;
  numero: string;
  date: Date | string;
  dateValidite?: Date | string | null;
  dateEcheance?: Date | string | null;
  dossier?: string | null;
  referenceBC?: string | null;
  referenceORClient?: string | null;
  referenceDevis?: string | null;
  client: {
    nom: string;
    telephone?: string | null;
    email?: string | null;
    adresse?: string | null;
    doitMentions?: string | null;
  };
  vehicule: {
    marque?: string | null;
    modele?: string | null;
    immatriculation?: string | null;
    chassis?: string | null;
    kilometrage?: number | null;
    service?: string | null;
  };
  objet?: string | null;
  lignes: LigneDocumentCommercial[];
  /** Main-d'œuvre forfaitaire : affichée en ligne de pied de tableau, prix unique seulement. */
  mainOeuvreMontant?: number | null;
  /** TVA et IR sont ajoutés au total (et non retenus) : IR affiché positivement. */
  taxesAjoutees?: boolean;
  montantHT: number;
  montantTVA: number;
  tvaPourcent?: number | null;
  montantRetenue: number;
  retenuePourcent?: number | null;
  libelleRetenue?: string | null;
  montantTTC: number;
  netAPayer: number;
  conditions?: string | null;
  modePaiement?: string | null;
  signatureClient?: string | null;
  signatureClientNom?: string | null;
  proforma?: boolean;
}

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  corps: { flexGrow: 1, justifyContent: "space-between" },
  metaStrip: {
    flexDirection: "row",
    columnGap: 6,
    marginBottom: 0,
  },
  metaStripCell: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingVertical: 7,
    paddingHorizontal: 9,
    backgroundColor: "#fafaf8",
  },
  metaStripLabel: {
    fontSize: 7.6,
    color: couleurs.gris,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 3,
  },
  metaStripValeur: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  titre: {
    fontSize: 21,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.4,
    color: couleurs.encre,
    lineHeight: 1,
  },
  filetTitre: {
    width: 58,
    height: 2.4,
    backgroundColor: VERT_CPS,
    marginTop: 5,
  },
  numero: {
    fontSize: 9.2,
    fontFamily: "Helvetica-Bold",
    marginTop: 6,
  },
  metaBox: {
    width: 218,
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  metaLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2.5,
  },
  metaLabel: {
    fontSize: 7,
    color: couleurs.gris,
    textTransform: "uppercase",
    letterSpacing: 0.25,
  },
  metaValeur: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    maxWidth: 130,
  },
  grilleInfo: {
    flexDirection: "row",
    columnGap: 8,
  },
  boite: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 11,
  },
  boiteClient: { width: "56%" },
  boiteVehicule: { width: "44%" },
  surtitre: {
    fontSize: 8.4,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.45,
    marginBottom: 3,
    paddingBottom: 2,
    borderBottomWidth: 0.6,
    borderBottomColor: "#b8b5ac",
  },
  clientNom: {
    fontSize: 10.6,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2.5,
  },
  texte: { fontSize: 9.1, lineHeight: 1.5 },
  texteGras: { fontSize: 9.1, lineHeight: 1.5, fontFamily: "Helvetica-Bold" },
  objet: {
    borderLeftWidth: 2,
    borderLeftColor: VERT_CPS,
    paddingLeft: 6,
    paddingVertical: 4,
  },
  objetLabel: {
    fontSize: 7.4,
    color: couleurs.gris,
    textTransform: "uppercase",
    letterSpacing: 0.25,
  },
  objetValeur: { fontSize: 9.2, fontFamily: "Helvetica-Bold", marginTop: 2 },
  table: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
  },
  tableHead: {
    flexDirection: "row",
    backgroundColor: "#e9e7e0",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 6.5,
    paddingHorizontal: 6,
  },
  tableHeadCompact: { paddingVertical: 3, paddingHorizontal: 4 },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 8,
    paddingHorizontal: 6,
    minHeight: 27,
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  tableRowCompact: { paddingVertical: 3, paddingHorizontal: 4, minHeight: 15 },
  th: { fontSize: 8.2, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 9.1, lineHeight: 1.35 },
  thCompact: { fontSize: 7, letterSpacing: 0.1 },
  tdCompact: { fontSize: 7.6, lineHeight: 1.2 },
  cNum: { width: "6%" },
  cDes: { width: "46%" },
  cRef: { width: "16%" },
  cQte: { width: "9%", textAlign: "center" },
  cPu: { width: "11.5%", textAlign: "right" },
  cTot: { width: "11.5%", textAlign: "right" },
  bas: {
    flexDirection: "row",
    columnGap: 9,
  },
  conditions: { width: "57%" },
  totals: { width: "43%" },
  conditionsBox: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 11,
    minHeight: 108,
  },
  conditionsBoxCompact: { padding: 7, minHeight: 64 },
  conditionsTitre: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.35,
    marginBottom: 4,
  },
  totalLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.4,
    borderTopColor: "#b7b4aa",
    paddingVertical: 5.5,
  },
  totalLigneCompact: { paddingVertical: 2.4 },
  totalLigneForte: {
    borderTopWidth: 0.9,
    borderTopColor: couleurs.encre,
    marginTop: 1,
  },
  totalLabel: { fontSize: 8.7, color: couleurs.gris },
  totalValeur: {
    fontSize: 9.7,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  netBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: VERT_CPS,
    paddingVertical: 9,
    paddingHorizontal: 9,
    marginTop: 3,
  },
  netBoxCompact: { paddingVertical: 5, paddingHorizontal: 7 },
  netLabel: {
    fontSize: 9.2,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    letterSpacing: 0.35,
  },
  netValeur: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
  },
  lettres: {
    fontSize: 8.9,
    fontStyle: "italic",
    lineHeight: 1.45,
    paddingLeft: 8,
    borderLeftWidth: 0.8,
    borderLeftColor: "#b8b5ac",
  },
  lettresCompact: { fontSize: 7.9, lineHeight: 1.35 },
  signatures: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  reglement: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 11,
    backgroundColor: "#fafaf8",
  },
  reglementCompact: { padding: 7 },
  reglementTitre: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.35,
    marginBottom: 4,
  },
  reglementLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  reglementLigneCompact: { marginBottom: 2 },
  reglementLabel: { fontSize: 8.8, color: couleurs.gris },
  reglementValeur: { fontSize: 9.2, fontFamily: "Helvetica-Bold" },
  signatureDate: { fontSize: 7.8, color: couleurs.gris, marginTop: 2 },
  proforma: {
    marginTop: 5,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#8a1c1c",
    letterSpacing: 0.3,
  },
});

function formater(n: number) {
  const valeur = Math.round(Number(n) || 0);
  const signe = valeur < 0 ? "-" : "";
  return signe + String(Math.abs(valeur)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function dateOuTiret(date?: Date | string | null) {
  if (!date) return "—";
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "—" : formatDate(d);
}

function nombreLisible(n: number) {
  return formater(n);
}

export function DocumentCommercialPdf({ doc }: { doc: DocumentCommercialData }) {
  const totalTVA = doc.montantTVA;
  const totalRetenue = doc.montantRetenue;
  const mainOeuvre = Math.max(0, Number(doc.mainOeuvreMontant ?? 0));
  const echeance = doc.mode === "DEVIS" ? doc.dateValidite : doc.dateEcheance;
  const echeanceLabel = doc.mode === "DEVIS" ? "Validité" : "Échéance";
  const conditions =
    doc.conditions?.trim() ||
    (doc.mode === "DEVIS"
      ? "Devis valable selon la durée indiquée ci-dessus. Travaux après réception du bon de commande et validation de la proforma. Pièces neuves ou d’origine selon disponibilité. Garantie selon les conditions CPS."
      : "Paiement selon les conditions convenues. Merci de rappeler le numéro de facture lors de votre règlement.");
  // Au-delà de 6 lignes, on resserre uniquement les tableaux, les blocs et les
  // signatures : le document reste lisible et tient sur une seule page A4.
  const compact = doc.lignes.length + (mainOeuvre > 0 ? 1 : 0) > 6;
  const thStyle = (...extra: any[]) => [s.th, ...(compact ? [s.thCompact] : []), ...extra];
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];
  const totalLigneStyle = compact ? [s.totalLigne, s.totalLigneCompact] : s.totalLigne;
  const totalLigneForteStyle = compact ? [s.totalLigneForte, s.totalLigneCompact] : s.totalLigneForte;
  const afficherTTC = doc.taxesAjoutees
    ? totalTVA > 0 || totalRetenue > 0
    : Math.round(doc.montantTTC) !== Math.round(doc.montantHT - totalRetenue);

  return (
    <CpsPage>
      <View style={s.corps}>
      <View>
      <EnteteDocument
        titre={doc.mode === "PROFORMA" ? "FACTURE PROFORMA" : doc.mode}
        reference={`N° ${doc.numero}${doc.dossier ? ` · Dossier ${doc.dossier}` : ""}`}
        date={dateOuTiret(doc.date)}
      />

      <View style={s.metaStrip}>
        <View style={s.metaStripCell}>
          <Text style={s.metaStripLabel}>{echeanceLabel}</Text>
          <Text style={s.metaStripValeur}>{dateOuTiret(echeance)}</Text>
        </View>
        <View style={s.metaStripCell}>
          <Text style={s.metaStripLabel}>Dossier</Text>
          <Text style={s.metaStripValeur}>{doc.dossier || "—"}</Text>
        </View>
        {doc.referenceBC ? (
          <View style={s.metaStripCell}>
            <Text style={s.metaStripLabel}>N° BC client</Text>
            <Text style={s.metaStripValeur}>{doc.referenceBC}</Text>
          </View>
        ) : null}
        {doc.referenceORClient ? (
          <View style={s.metaStripCell}>
            <Text style={s.metaStripLabel}>N° OR client</Text>
            <Text style={s.metaStripValeur}>{doc.referenceORClient}</Text>
          </View>
        ) : null}
        {doc.referenceDevis ? (
          <View style={s.metaStripCell}>
            <Text style={s.metaStripLabel}>Réf. devis</Text>
            <Text style={s.metaStripValeur}>{doc.referenceDevis}</Text>
          </View>
        ) : null}
      </View>

      {doc.proforma ? (
        <Text style={[s.proforma, { textAlign: "center", marginTop: 5 }]}>
          DOCUMENT PROFORMA — NE VAUT PAS ENCAISSEMENT
        </Text>
      ) : null}
      </View>

      <View style={s.grilleInfo}>
        <View style={[s.boite, s.boiteClient]}>
          <Text style={s.surtitre}>CLIENT</Text>
          <Text style={s.clientNom}>{doc.client.nom || "—"}</Text>
          {doc.client.telephone ? <Text style={s.texte}>Tél. : {doc.client.telephone}</Text> : null}
          {doc.client.email ? <Text style={s.texte}>E-mail : {doc.client.email}</Text> : null}
          {doc.client.adresse ? <Text style={s.texte}>Adresse : {doc.client.adresse}</Text> : null}
          {doc.client.doitMentions ? (
            <Text style={[s.texteGras, { marginTop: 3 }]}>DOIT : {doc.client.doitMentions}</Text>
          ) : null}
        </View>
        <View style={[s.boite, s.boiteVehicule]}>
          <Text style={s.surtitre}>VÉHICULE</Text>
          <Text style={s.texteGras}>
            {[doc.vehicule.marque, doc.vehicule.modele].filter(Boolean).join(" ") || "—"}
          </Text>
          <Text style={s.texte}>IMMAT. : {doc.vehicule.immatriculation || "—"}</Text>
          <Text style={s.texte}>CHÂSSIS : {doc.vehicule.chassis || "—"}</Text>
          <Text style={s.texte}>
            KM : {doc.vehicule.kilometrage ? `${nombreLisible(doc.vehicule.kilometrage)} km` : "—"}
            {doc.vehicule.service ? ` · ${doc.vehicule.service}` : ""}
          </Text>
        </View>
      </View>

      {doc.objet ? (
        <View style={s.objet}>
          <Text style={s.objetLabel}>Objet</Text>
          <Text style={s.objetValeur}>{doc.objet}</Text>
        </View>
      ) : null}

      <View style={s.table}>
        <View style={compact ? [s.tableHead, s.tableHeadCompact] : s.tableHead}>
          <Text style={thStyle(s.cNum)}>N°</Text>
          <Text style={thStyle(s.cDes)}>Désignation</Text>
          <Text style={thStyle(s.cRef)}>Référence</Text>
          <Text style={thStyle(s.cQte)}>Qté</Text>
          <Text style={thStyle(s.cPu)}>P.U.</Text>
          <Text style={thStyle(s.cTot)}>Prix total</Text>
        </View>
        {doc.lignes.length === 0 && mainOeuvre <= 0 ? (
          <View style={s.tableRow}>
            <Text style={tdStyle(s.cDes)}>Aucune ligne enregistrée.</Text>
          </View>
        ) : (
          doc.lignes.map((ligne, index) => (
            <View
              key={`${ligne.designation}-${index}`}
              style={
                compact
                  ? [s.tableRow, s.tableRowCompact, index === doc.lignes.length - 1 && mainOeuvre <= 0 ? s.tableRowLast : {}]
                  : [s.tableRow, index === doc.lignes.length - 1 && mainOeuvre <= 0 ? s.tableRowLast : {}]
              }
            >
              <Text style={tdStyle(s.cNum)}>{index + 1}</Text>
              <Text style={tdStyle(s.cDes)}>{ligne.designation}</Text>
              <Text style={tdStyle(s.cRef)}>{ligne.reference || "—"}</Text>
              <Text style={tdStyle(s.cQte)}>
                {ligne.quantite.toLocaleString("fr-FR")}
                {ligne.unite ? ` ${ligne.unite}` : ""}
              </Text>
              <Text style={tdStyle(s.cPu)}>{formater(ligne.prixUnitaire)}</Text>
              <Text style={tdStyle(s.cTot)}>{formater(ligne.montant)}</Text>
            </View>
          ))
        )}
        {mainOeuvre > 0 ? (
          <View
            style={
              compact
                ? [s.tableRow, s.tableRowCompact, s.tableRowLast, { backgroundColor: "#f4f2ec" }]
                : [s.tableRow, s.tableRowLast, { backgroundColor: "#f4f2ec" }]
            }
          >
            <Text style={tdStyle(s.cNum, { color: couleurs.gris })}>—</Text>
            <Text style={tdStyle(s.cDes, { fontFamily: "Helvetica-Bold" })}>Main-d&apos;œuvre</Text>
            <Text style={tdStyle(s.cRef, { color: couleurs.gris })}>—</Text>
            <Text style={tdStyle(s.cQte, { color: couleurs.gris })}>—</Text>
            <Text style={tdStyle(s.cPu, { color: couleurs.gris })}>—</Text>
            <Text style={tdStyle(s.cTot)}>{formater(mainOeuvre)}</Text>
          </View>
        ) : null}
      </View>

      <View style={s.bas}>
        <View style={s.conditions}>
          <View style={compact ? [s.conditionsBox, s.conditionsBoxCompact] : s.conditionsBox}>
            <Text style={s.conditionsTitre}>CONDITIONS</Text>
            <Text style={s.texte}>{conditions}</Text>
            {doc.referenceDevis && doc.mode !== "DEVIS" ? (
              <Text style={[s.texte, { marginTop: 2 }]}>Devis de référence : {doc.referenceDevis}</Text>
            ) : null}
          </View>
        </View>
        <View style={s.totals}>
          <View style={totalLigneStyle}>
            <Text style={s.totalLabel}>MONTANT HT</Text>
            <Text style={s.totalValeur}>{formater(doc.montantHT)} FCFA</Text>
          </View>
          {totalTVA > 0 ? (
            <View style={totalLigneStyle}>
              <Text style={s.totalLabel}>
                TVA {doc.tvaPourcent ? `(${String(doc.tvaPourcent).replace(".", ",")} %)` : ""}
              </Text>
              <Text style={s.totalValeur}>{formater(totalTVA)} FCFA</Text>
            </View>
          ) : null}
          {totalRetenue > 0 ? (
            <View style={totalLigneStyle}>
              <Text style={s.totalLabel}>
                {doc.libelleRetenue || "IR"}{" "}
                {doc.retenuePourcent ? `(${String(doc.retenuePourcent).replace(".", ",")} %)` : ""}
              </Text>
              <Text style={s.totalValeur}>
                {doc.taxesAjoutees ? "" : "- "}
                {formater(totalRetenue)} FCFA
              </Text>
            </View>
          ) : null}
          {afficherTTC ? (
            <View style={totalLigneStyle}>
              <Text style={s.totalLabel}>MONTANT TTC</Text>
              <Text style={s.totalValeur}>{formater(doc.montantTTC)} FCFA</Text>
            </View>
          ) : null}
          <View style={compact ? [s.netBox, s.netBoxCompact] : s.netBox}>
            <Text style={s.netLabel}>NET À PAYER</Text>
            <Text style={s.netValeur}>{formater(doc.netAPayer)} FCFA</Text>
          </View>
        </View>
      </View>

      <Text style={compact ? [s.lettres, s.lettresCompact] : s.lettres}>
        Arrêté {doc.mode === "DEVIS" ? "le présent devis" : "la présente facture"}
        {doc.mode === "PROFORMA" ? " proforma" : ""} à la somme de : {montantEnLettres(doc.netAPayer)}
      </Text>

      <View style={compact ? [s.reglement, s.reglementCompact] : s.reglement}>
        <Text style={s.reglementTitre}>RÈGLEMENT</Text>
        <View style={compact ? [s.reglementLigne, s.reglementLigneCompact] : s.reglementLigne}>
          <Text style={s.reglementLabel}>Mode de paiement</Text>
          <Text style={s.reglementValeur}>{doc.modePaiement || "Espèces / virement bancaire"}</Text>
        </View>
        <View style={compact ? [s.reglementLigne, s.reglementLigneCompact] : s.reglementLigne}>
          <Text style={s.reglementLabel}>{doc.mode === "DEVIS" ? "Validité du devis" : "Date d’échéance"}</Text>
          <Text style={s.reglementValeur}>{dateOuTiret(echeance)}</Text>
        </View>
        <View style={compact ? [s.reglementLigne, s.reglementLigneCompact] : s.reglementLigne}>
          <Text style={s.reglementLabel}>Banque</Text>
          <Text style={s.reglementValeur}>SGBC Maroua — compte 06 08 0265039 08</Text>
        </View>
        <View style={compact ? [s.reglementLigne, s.reglementLigneCompact] : s.reglementLigne}>
          <Text style={s.reglementLabel}>Référence à rappeler</Text>
          <Text style={s.reglementValeur}>{doc.numero}</Text>
        </View>
      </View>

      <View style={s.signatures}>
        <BlocSignature
          titre="LE CLIENT"
          nom={doc.signatureClientNom || doc.client.nom || "Nom & signature"}
          compact={compact}
        />
        <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" compact={compact} />
      </View>
      {doc.mode === "DEVIS" ? (
        <Text style={[s.signatureDate, { marginTop: 5 }]}>Bon pour accord — signature du client à apposer manuellement après impression.</Text>
      ) : null}
      </View>
    </CpsPage>
  );
}

export function DocumentCommercial({ doc }: { doc: DocumentCommercialData }) {
  return (
    <DocumentCps>
      <DocumentCommercialPdf doc={doc} />
    </DocumentCps>
  );
}
