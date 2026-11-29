import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import { styles, formatDate, formatMontant, CPS1_PATH, CPS2_PATH } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

const localStyles = StyleSheet.create({
  reference: { fontSize: 10, color: "#374151", marginBottom: 10 },
  paragraphe: { fontSize: 10.5, lineHeight: 1.55, marginBottom: 8, textAlign: "justify" },
  encadre: {
    border: "0.5 solid #cbd5d1",
    backgroundColor: "#f8faf7",
    padding: 8,
    marginBottom: 8,
  },
  ligne: { flexDirection: "row", justifyContent: "space-between", fontSize: 9.6, marginBottom: 3 },
  cle: { color: "#6b7280" },
  valeur: { fontWeight: "bold" },
  forte: { fontSize: 10.5, fontWeight: "bold", color: "#14532d", marginTop: 4, marginBottom: 6 },
  signatureRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 20 },
  signatureBox: { width: "38%", borderTop: "1 solid #000", paddingTop: 4, textAlign: "center" },
  cachet: { alignItems: "flex-end", marginTop: 6 },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  const tva = client.tvaPourcent ? Math.round((facture.montantTotal * client.tvaPourcent) / 100) : 0;
  const retenue = client.retenuePourcent ? Math.round((facture.montantTotal * client.retenuePourcent) / 100) : 0;
  const netAPayer = facture.montantTotal + tva - retenue;
  const nomClient = `${client.prenom ?? ""} ${client.nom ?? ""}`.trim();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Image src={CPS1_PATH} style={styles.headerImage} />
        <Text style={styles.brandName}>GARAGES CPS MAROUA</Text>
        <Text style={styles.brandLine}>Centre Polytechnique du Sahel (Sarl) - Maroua</Text>
        <View style={styles.header}>
          <Text style={styles.title}>Attestation de services faits</Text>
          <Text style={styles.subtitle}>Référence facture N° {facture.numeroFacture}</Text>
        </View>

        <Text style={localStyles.reference}>
          Maroua, le {formatDate(facture.dateEmission)}
        </Text>

        <Text style={localStyles.paragraphe}>
          Nous, <Text style={{ fontWeight: "bold" }}>GARAGES CPS MAROUA</Text> — Centre
          Polytechnique du Sahel (Sarl), BP 313 Maroua, face Stade Municipal, immatriculée sous le
          RC/MVR/18/B/063 — attestons par la présente que la société / le client{" "}
          <Text style={{ fontWeight: "bold" }}>{nomClient}</Text>
          {client.telephone ? `, contact ${client.telephone},` : ""} a fait effectuer dans nos
          ateliers les prestations suivantes :
        </Text>

        <View style={localStyles.encadre}>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Véhicule</Text>
            <Text style={localStyles.valeur}>
              {vehicle ? `${vehicle.marque} ${vehicle.modele}` : "—"}
            </Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Immatriculation</Text>
            <Text style={localStyles.valeur}>{vehicle?.matricule ?? "—"}</Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Ordre de réparation</Text>
            <Text style={localStyles.valeur}>{or?.numeroOR ?? "—"}</Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Date d&apos;entrée</Text>
            <Text style={localStyles.valeur}>{or?.dateEntree ? formatDate(or.dateEntree) : "—"}</Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Date de sortie</Text>
            <Text style={localStyles.valeur}>{or?.dateSortie ? formatDate(or.dateSortie) : "—"}</Text>
          </View>
        </View>

        <Text style={localStyles.forte}>Détail des prestations et pièces fournies</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.col1}>#</Text>
            <Text style={styles.col2}>Désignation</Text>
            <Text style={styles.col3}>Quantité</Text>
            <Text style={styles.col4}>Prix unitaire</Text>
            <Text style={styles.col5}>Total</Text>
          </View>
          {pieces.map((item, index) => (
            <View key={`att-${item.id}-${index}`} style={styles.tableRow}>
              <Text style={styles.col1}>{index + 1}</Text>
              <Text style={styles.col2}>{item.piece?.designation || "-"}</Text>
              <Text style={styles.col3}>{item.quantite}</Text>
              <Text style={styles.col4}>{formatMontant(item.prixUnitaire)}</Text>
              <Text style={styles.col5}>{formatMontant(item.quantite * item.prixUnitaire)}</Text>
            </View>
          ))}
          <View style={styles.tableRow}>
            <Text style={styles.col1}></Text>
            <Text style={styles.col2}>Main-d&apos;œuvre</Text>
            <Text style={styles.col3}></Text>
            <Text style={styles.col4}></Text>
            <Text style={styles.col5}>{formatMontant(facture.montantMainOeuvre)}</Text>
          </View>
        </View>

        <View style={localStyles.encadre}>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Montant total des prestations (HT)</Text>
            <Text style={localStyles.valeur}>{formatMontant(facture.montantTotal)}</Text>
          </View>
          {tva > 0 && (
            <View style={localStyles.ligne}>
              <Text style={localStyles.cle}>TVA (19,25 %)</Text>
              <Text style={localStyles.valeur}>{formatMontant(tva)}</Text>
            </View>
          )}
          {retenue > 0 && (
            <View style={localStyles.ligne}>
              <Text style={localStyles.cle}>
                {client.libelleRetenue || "IR"} ({String(client.retenuePourcent).replace(".", ",")} %)
              </Text>
              <Text style={localStyles.valeur}>- {formatMontant(retenue)}</Text>
            </View>
          )}
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Net à payer</Text>
            <Text style={localStyles.valeur}>{formatMontant(netAPayer)}</Text>
          </View>
        </View>

        <Text style={localStyles.paragraphe}>
          Arrêtée la présente attestation à la somme de{" "}
          <Text style={{ fontWeight: "bold" }}>{montantEnLettres(netAPayer)}</Text>.
        </Text>
        <Text style={localStyles.paragraphe}>
          La présente attestation est délivrée à l&apos;intéressé(e) pour servir et valoir ce que de
          droit.
        </Text>

        <View style={localStyles.signatureRow}>
          <View style={localStyles.signatureBox}>
            <Text>Le Directeur — GARAGES CPS MAROUA</Text>
            {or?.ficheCloture?.signatureAdmin && (
              <Image
                src={or.ficheCloture.signatureAdmin}
                style={{ height: 40, marginTop: 4, objectFit: "contain" }}
              />
            )}
          </View>
        </View>

        <View style={styles.footerContainer} fixed>
          <Image src={CPS2_PATH} style={styles.footerImage} />
          <Text style={styles.footer}>
            CPS MAROUA — Attestation de services faits — Facture {facture.numeroFacture} — Généré le{" "}
            {formatDate(new Date())}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
