import fs from "fs";
import path from "path";
import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";

/**
 * Socle documentaire CPS Maroua.
 * Reproduit l'en-tête officiel (bannière CPS1.png) et le pied de page légal
 * (bandeau CPS2.png) présents sur les factures, proformas, fiches et bordereaux.
 */

function dataUri(filename: string): string {
  const filePath = path.join(process.cwd(), "public", filename);
  const buffer = fs.readFileSync(filePath);
  const mime = filename.toLowerCase().endsWith(".jpg") || filename.toLowerCase().endsWith(".jpeg")
    ? "image/jpeg"
    : "image/png";
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

export const BANNIERE_CPS = dataUri("CPS1.png");
export const PIED_CPS = dataUri("CPS2.png");

export const couleurs = {
  encre: "#111111",
  gris: "#555555",
  grisClair: "#888888",
  filet: "#333333",
  fond: "#f4f4f2",
};

export const cpsStyles = StyleSheet.create({
  page: {
    paddingTop: 22,
    paddingHorizontal: 30,
    paddingBottom: 74,
    fontSize: 8.5,
    fontFamily: "Helvetica",
    color: couleurs.encre,
  },
  pagePaysage: {
    paddingTop: 18,
    paddingHorizontal: 26,
    paddingBottom: 70,
    fontSize: 8.5,
    fontFamily: "Helvetica",
    color: couleurs.encre,
  },
  banniere: {
    width: "100%",
    marginBottom: 10,
  },
  pied: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 12,
    paddingHorizontal: 24,
  },
  piedImage: { width: "100%" },
  titre: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginBottom: 0,
    letterSpacing: 0.5,
  },
  enteteDoc: {
    marginBottom: 10,
  },
  filetTitre: {
    width: 44,
    height: 2,
    backgroundColor: "#2f4a3a",
    alignSelf: "center",
    marginTop: 4,
    marginBottom: 5,
  },
  metaDoc: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    minHeight: 11,
  },
  metaDocTexte: {
    fontSize: 8,
    color: couleurs.gris,
  },
  corps: {
    flexGrow: 1,
    flexDirection: "column",
  },
  sousTitre: {
    fontSize: 9,
    textAlign: "center",
    marginBottom: 8,
    fontFamily: "Helvetica-Bold",
  },
  ligneMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  texte: { fontSize: 8.6, lineHeight: 1.4 },
  texteGras: { fontSize: 8.6, fontFamily: "Helvetica-Bold" },
  label: { fontSize: 7.5, color: couleurs.gris, textTransform: "uppercase", letterSpacing: 0.3 },
  valeur: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  encadre: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    padding: 6,
    marginBottom: 7,
  },
  blocTitre: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.8,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.35,
  },
  grille: { flexDirection: "row", gap: 8 },
  col: { flex: 1 },
  champ: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#bbbbbb",
    paddingVertical: 3,
    alignItems: "flex-end",
  },
  champLabel: { width: "46%", fontSize: 7.5, color: couleurs.gris },
  champValeur: { flex: 1, fontSize: 8.5, fontFamily: "Helvetica-Bold", paddingLeft: 4 },
  table: { borderWidth: 0.8, borderColor: couleurs.filet, marginBottom: 7 },
  thead: {
    flexDirection: "row",
    backgroundColor: "#ececea",
    borderBottomWidth: 0.8,
    borderBottomColor: couleurs.filet,
    paddingVertical: 4,
    paddingHorizontal: 3,
  },
  th: { fontSize: 7.6, fontFamily: "Helvetica-Bold" },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 0.4,
    borderBottomColor: "#999999",
    paddingVertical: 3,
    paddingHorizontal: 3,
    minHeight: 15,
  },
  td: { fontSize: 8 },
  tdGras: { fontSize: 8.5, fontFamily: "Helvetica-Bold" },
  case: {
    width: 9,
    height: 9,
    borderWidth: 0.7,
    borderColor: couleurs.filet,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 3,
  },
  caseTexte: { fontSize: 7, fontFamily: "Helvetica-Bold", lineHeight: 1 },
  signatureLigne: {
    borderTopWidth: 0.8,
    borderTopColor: couleurs.filet,
    width: 170,
    paddingTop: 4,
    marginTop: 28,
  },
  signatureLabel: { fontSize: 8, fontFamily: "Helvetica-Bold" },
  signatureImage: { width: 100, height: 30, objectFit: "contain", marginTop: 2 },
  signatureImageCompact: { width: 90, height: 22, objectFit: "contain", marginTop: 2 },
  signatureLigneCompact: { marginTop: 12 },
  totalLigne: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 0.5,
    borderTopColor: "#888888",
    paddingVertical: 2,
  },
  totalLabel: { width: 160, textAlign: "right", paddingRight: 8, fontSize: 8.3 },
  totalValeur: { width: 85, textAlign: "right", fontSize: 8.6, fontFamily: "Helvetica-Bold" },
  piedTexte: { fontSize: 7, color: couleurs.gris, textAlign: "center", marginTop: 6 },
});

/** Bandeau officiel en haut de chaque page. */
export function CpsBanniere() {
  return <Image src={BANNIERE_CPS} style={cpsStyles.banniere} />;
}

/** Pied de page légal noir (image officielle). */
export function CpsPied() {
  return (
    <View fixed style={cpsStyles.pied}>
      <Image src={PIED_CPS} style={cpsStyles.piedImage} />
    </View>
  );
}

export function CpsPage({ children, paysage = false }: { children: React.ReactNode; paysage?: boolean }) {
  return (
    <Page size="A4" orientation={paysage ? "landscape" : "portrait"} style={paysage ? cpsStyles.pagePaysage : cpsStyles.page}>
      <CpsBanniere />
      <View style={cpsStyles.corps}>{children}</View>
      <CpsPied />
    </Page>
  );
}

/**
 * En-tête documentaire unique : titre centré, filet, référence à gauche
 * et lieu/date à droite. Utilisé par toutes les pièces CPS pour garantir
 * le même rythme vertical et la même hiérarchie d'un document à l'autre.
 */
export function EnteteDocument({
  titre,
  reference,
  date,
}: {
  titre: string;
  reference?: string | null;
  date?: string | null;
}) {
  return (
    <View style={cpsStyles.enteteDoc}>
      <Text style={cpsStyles.titre}>{titre}</Text>
      <View style={cpsStyles.filetTitre} />
      <View style={cpsStyles.metaDoc}>
        <Text style={cpsStyles.metaDocTexte}>{reference || ""}</Text>
        <Text style={cpsStyles.metaDocTexte}>{date ? `Maroua le ${date}` : ""}</Text>
      </View>
    </View>
  );
}

/** Petite case à cocher imprimable. */
export function Case({ coche = false }: { coche?: boolean }) {
  return (
    <View style={cpsStyles.case}>
      {coche ? <Text style={cpsStyles.caseTexte}>X</Text> : null}
    </View>
  );
}

/** Champ libellé + valeur sur une ligne. */
export function Champ({ label, valeur, largeurLabel = "46%" }: { label: string; valeur?: string | null; largeurLabel?: string }) {
  return (
    <View style={cpsStyles.champ}>
      <Text style={[cpsStyles.champLabel, { width: largeurLabel }]}>{label}</Text>
      <Text style={cpsStyles.champValeur}>{valeur || "—"}</Text>
    </View>
  );
}

/** Bloc de signature (image data URI ou ligne à signer). */
export function BlocSignature({
  titre,
  nom,
  signature,
  largeur = 190,
  compact = false,
}: {
  titre: string;
  nom?: string | null;
  signature?: string | null;
  largeur?: number;
  compact?: boolean;
}) {
  return (
    <View style={{ width: largeur }}>
      <Text style={cpsStyles.signatureLabel}>{titre}</Text>
      {signature ? (
        <Image src={signature} style={compact ? cpsStyles.signatureImageCompact : cpsStyles.signatureImage} />
      ) : (
        <View style={{ height: compact ? 20 : 34 }} />
      )}
      <View
        style={[
          cpsStyles.signatureLigne,
          { width: largeur - 20 },
          compact ? cpsStyles.signatureLigneCompact : {},
        ]}
      />
      <Text style={{ fontSize: 8, marginTop: 2 }}>{nom || "Nom & signature"}</Text>
    </View>
  );
}

/** Document complet prêt à être rendu par @react-pdf/renderer. */
export function DocumentCps({ children }: { children: React.ReactNode }) {
  return <Document>{children}</Document>;
}
