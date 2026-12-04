import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs } from "./kit";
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
    marginBottom: 7,
  },
  boite: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 6,
  },
  boiteClient: { width: "56%" },
  boiteVehicule: { width: "44%" },
  surtitre: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.45,
    marginBottom: 3,
    paddingBottom: 2,
    borderBottomWidth: 0.6,
    borderBottomColor: "#b8b5ac",
  },
  clientNom: {
    fontSize: 9.2,
    fontFamily: "Helvetica-Bold",
    marginBottom: 1.5,
  },
  texte: { fontSize: 7.9, lineHeight: 1.35 },
  texteGras: { fontSize: 7.9, lineHeight: 1.35, fontFamily: "Helvetica-Bold" },
  objet: {
    borderLeftWidth: 2,
    borderLeftColor: VERT_CPS,
    paddingLeft: 6,
    paddingVertical: 2,
    marginBottom: 7,
  },
  objetLabel: {
    fontSize: 7,
    color: couleurs.gris,
    textTransform: "uppercase",
    letterSpacing: 0.25,
  },
  objetValeur: { fontSize: 8.4, fontFamily: "Helvetica-Bold", marginTop: 1 },
  table: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    marginBottom: 7,
  },
  tableHead: {
    flexDirection: "row",
    backgroundColor: "#e9e7e0",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 4,
    paddingHorizontal: 4,
    minHeight: 17,
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  th: { fontSize: 7.2, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  td: { fontSize: 7.8, lineHeight: 1.25 },
  cNum: { width: "6%" },
  cDes: { width: "46%" },
  cRef: { width: "16%" },
  cQte: { width: "9%", textAlign: "center" },
  cPu: { width: "11.5%", textAlign: "right" },
  cTot: { width: "11.5%", textAlign: "right" },
  bas: {
    flexDirection: "row",
    columnGap: 9,
    marginBottom: 7,
  },
  conditions: { width: "57%" },
  totals: { width: "43%" },
  conditionsBox: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 6,
    minHeight: 82,
  },
  conditionsTitre: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.35,
    marginBottom: 3,
  },
  totalLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.4,
    borderTopColor: "#b7b4aa",
    paddingVertical: 2.7,
  },
  totalLigneForte: {
    borderTopWidth: 0.9,
    borderTopColor: couleurs.encre,
    marginTop: 1,
  },
  totalLabel: { fontSize: 8, color: couleurs.gris },
  totalValeur: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  netBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: VERT_CPS,
    paddingVertical: 5,
    paddingHorizontal: 6,
    marginTop: 3,
  },
  netLabel: {
    fontSize: 8.2,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    letterSpacing: 0.35,
  },
  netValeur: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
  },
  lettres: {
    fontSize: 7.8,
    fontStyle: "italic",
    lineHeight: 1.35,
    marginBottom: 8,
    paddingLeft: 6,
    borderLeftWidth: 0.8,
    borderLeftColor: "#b8b5ac",
  },
  signatures: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  reglement: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 6,
    marginBottom: 8,
  },
  reglementTitre: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: VERT_CPS,
    letterSpacing: 0.35,
    marginBottom: 3,
  },
  reglementLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  reglementLabel: { fontSize: 7.5, color: couleurs.gris },
  reglementValeur: { fontSize: 7.9, fontFamily: "Helvetica-Bold" },
  signatureDate: { fontSize: 7.2, color: couleurs.gris, marginTop: 2 },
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
  const echeance = doc.mode === "DEVIS" ? doc.dateValidite : doc.dateEcheance;
  const echeanceLabel = doc.mode === "DEVIS" ? "Validité" : "Échéance";
  const conditions =
    doc.conditions?.trim() ||
    (doc.mode === "DEVIS"
      ? "Devis valable selon la durée indiquée ci-dessus. Travaux après réception du bon de commande et validation de la proforma. Pièces neuves ou d’origine selon disponibilité. Garantie selon les conditions CPS."
      : "Paiement selon les conditions convenues. Merci de rappeler le numéro de facture lors de votre règlement.");

  return (
    <CpsPage>
      <View style={s.header}>
        <View>
          <Text style={s.titre}>{doc.mode === "PROFORMA" ? "FACTURE PROFORMA" : doc.mode}</Text>
          <View style={s.filetTitre} />
          <Text style={s.numero}>N° {doc.numero}</Text>
          {doc.proforma ? <Text style={s.proforma}>DOCUMENT PROFORMA — NE VAUT PAS ENCAISSEMENT</Text> : null}
        </View>
        <View style={s.metaBox}>
          <View style={s.metaLigne}>
            <Text style={s.metaLabel}>Date</Text>
            <Text style={s.metaValeur}>{dateOuTiret(doc.date)}</Text>
          </View>
          <View style={s.metaLigne}>
            <Text style={s.metaLabel}>{echeanceLabel}</Text>
            <Text style={s.metaValeur}>{dateOuTiret(echeance)}</Text>
          </View>
          <View style={s.metaLigne}>
            <Text style={s.metaLabel}>Dossier</Text>
            <Text style={s.metaValeur}>{doc.dossier || "—"}</Text>
          </View>
          {doc.referenceBC ? (
            <View style={s.metaLigne}>
              <Text style={s.metaLabel}>N° BC client</Text>
              <Text style={s.metaValeur}>{doc.referenceBC}</Text>
            </View>
          ) : null}
          {doc.referenceORClient ? (
            <View style={s.metaLigne}>
              <Text style={s.metaLabel}>N° OR client</Text>
              <Text style={s.metaValeur}>{doc.referenceORClient}</Text>
            </View>
          ) : null}
          {doc.referenceDevis ? (
            <View style={s.metaLigne}>
              <Text style={s.metaLabel}>Réf. devis</Text>
              <Text style={s.metaValeur}>{doc.referenceDevis}</Text>
            </View>
          ) : null}
        </View>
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
        <View style={s.tableHead}>
          <Text style={[s.cNum, s.th]}>N°</Text>
          <Text style={[s.cDes, s.th]}>Désignation</Text>
          <Text style={[s.cRef, s.th]}>Référence</Text>
          <Text style={[s.cQte, s.th]}>Qté</Text>
          <Text style={[s.cPu, s.th]}>P.U.</Text>
          <Text style={[s.cTot, s.th]}>Prix total</Text>
        </View>
        {doc.lignes.length === 0 ? (
          <View style={s.tableRow}>
            <Text style={[s.cDes, s.td]}>Aucune ligne enregistrée.</Text>
          </View>
        ) : (
          doc.lignes.map((ligne, index) => (
            <View key={`${ligne.designation}-${index}`} style={[s.tableRow, index === doc.lignes.length - 1 ? s.tableRowLast : {}]}>
              <Text style={[s.cNum, s.td]}>{index + 1}</Text>
              <Text style={[s.cDes, s.td]}>{ligne.designation}</Text>
              <Text style={[s.cRef, s.td]}>{ligne.reference || "—"}</Text>
              <Text style={[s.cQte, s.td]}>
                {ligne.quantite.toLocaleString("fr-FR")}
                {ligne.unite ? ` ${ligne.unite}` : ""}
              </Text>
              <Text style={[s.cPu, s.td]}>{formater(ligne.prixUnitaire)}</Text>
              <Text style={[s.cTot, s.td]}>{formater(ligne.montant)}</Text>
            </View>
          ))
        )}
      </View>

      <View style={s.bas}>
        <View style={s.conditions}>
          <View style={s.conditionsBox}>
            <Text style={s.conditionsTitre}>CONDITIONS</Text>
            <Text style={s.texte}>{conditions}</Text>
            {doc.referenceDevis && doc.mode !== "DEVIS" ? (
              <Text style={[s.texte, { marginTop: 2 }]}>Devis de référence : {doc.referenceDevis}</Text>
            ) : null}
          </View>
        </View>
        <View style={s.totals}>          <View style={s.totalLigne}>
            <Text style={s.totalLabel}>MONTANT HT</Text>
            <Text style={s.totalValeur}>{formater(doc.montantHT)} FCFA</Text>
          </View>
          {totalTVA > 0 ? (
            <View style={s.totalLigne}>
              <Text style={s.totalLabel}>TVA {doc.tvaPourcent ? `(${doc.tvaPourcent} %)` : ""}</Text>
              <Text style={s.totalValeur}>{formater(totalTVA)} FCFA</Text>
            </View>
          ) : null}
          {totalRetenue > 0 ? (
            <View style={s.totalLigne}>
              <Text style={s.totalLabel}>
                {doc.libelleRetenue || "IR"} {doc.retenuePourcent ? `(${doc.retenuePourcent} %)` : ""}
              </Text>
              <Text style={s.totalValeur}>- {formater(totalRetenue)} FCFA</Text>
            </View>
          ) : null}
          {Math.round(doc.montantTTC) !== Math.round(doc.montantHT - totalRetenue) ? (
            <View style={s.totalLigne}>
              <Text style={s.totalLabel}>MONTANT TTC</Text>
              <Text style={s.totalValeur}>{formater(doc.montantTTC)} FCFA</Text>
            </View>
          ) : null}
          <View style={s.netBox}>
            <Text style={s.netLabel}>NET À PAYER</Text>
            <Text style={s.netValeur}>{formater(doc.netAPayer)} FCFA</Text>
          </View>
        </View>
      </View>

      <Text style={s.lettres}>
        Arrêté {doc.mode === "DEVIS" ? "le présent devis" : "la présente facture"}
        {doc.mode === "PROFORMA" ? " proforma" : ""} à la somme de : {montantEnLettres(doc.netAPayer)}
      </Text>

      <View style={s.reglement}>
        <Text style={s.reglementTitre}>RÈGLEMENT</Text>
        <View style={s.reglementLigne}>
          <Text style={s.reglementLabel}>Mode de paiement</Text>
          <Text style={s.reglementValeur}>{doc.modePaiement || "Espèces / virement bancaire"}</Text>
        </View>
        <View style={s.reglementLigne}>
          <Text style={s.reglementLabel}>{doc.mode === "DEVIS" ? "Validité du devis" : "Date d’échéance"}</Text>
          <Text style={s.reglementValeur}>{dateOuTiret(echeance)}</Text>
        </View>
        <View style={s.reglementLigne}>
          <Text style={s.reglementLabel}>Banque</Text>
          <Text style={s.reglementValeur}>SGBC Maroua — compte 06 08 0265039 08</Text>
        </View>
        <View style={s.reglementLigne}>
          <Text style={s.reglementLabel}>Référence à rappeler</Text>
          <Text style={s.reglementValeur}>{doc.numero}</Text>
        </View>
      </View>

      <View style={{ flexGrow: 1 }} />

      <View style={s.signatures}>
        <BlocSignature
          titre="LE CLIENT"
          nom={doc.signatureClientNom || doc.client.nom || "Nom & signature"}
          signature={doc.signatureClient}
        />
        <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" />
      </View>
      {doc.mode === "DEVIS" ? (
        <Text style={[s.signatureDate, { marginTop: 5 }]}>Bon pour accord — date et signature du client.</Text>
      ) : null}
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
