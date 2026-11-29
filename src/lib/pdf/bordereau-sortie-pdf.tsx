import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import { styles, formatDate, formatMontant, CPS1_PATH, CPS2_PATH } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

const localStyles = StyleSheet.create({
  reference: { fontSize: 10, color: "#374151", marginBottom: 10, textAlign: "center" },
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
  signatureRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 18 },
  signatureBox: { width: "42%", borderTop: "1 solid #000", paddingTop: 4, textAlign: "center" },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function BordereauSortiePdf({ data }: { data: any }) {
  const creance = data;
  const facture = creance.facture;
  const or = creance.ordreReparation;
  const client = creance.client;
  const vehicle = or?.vehicle;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Image src={CPS1_PATH} style={styles.headerImage} />
        <Text style={styles.brandName}>GARAGES CPS MAROUA</Text>
        <Text style={styles.brandLine}>Centre Polytechnique du Sahel (Sarl) - Maroua</Text>
        <View style={styles.header}>
          <Text style={styles.title}>Bordereau de sortie avec solde</Text>
          <Text style={styles.subtitle}>
            Facture N° {facture.numeroFacture} — OR {or?.numeroOR}
          </Text>
        </View>
        <Text style={localStyles.reference}>
          Maroua, le {formatDate(creance.dateSortie)}
        </Text>

        <Text style={localStyles.paragraphe}>
          Le véhicule désigné ci-dessous est autorisé à quitter l&apos;atelier alors que le solde de
          la facture n&apos;est pas entièrement réglé. Le client s&apos;engage à payer le solde selon
          l&apos;échéancier ci-après.
        </Text>

        <View style={localStyles.encadre}>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Client</Text>
            <Text style={localStyles.valeur}>
              {client.prenom} {client.nom}
            </Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Téléphone</Text>
            <Text style={localStyles.valeur}>{client.telephone}</Text>
          </View>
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
            <Text style={localStyles.cle}>Date de sortie</Text>
            <Text style={localStyles.valeur}>{formatDate(creance.dateSortie)}</Text>
          </View>
          {creance.motif && (
            <View style={localStyles.ligne}>
              <Text style={localStyles.cle}>Motif</Text>
              <Text style={localStyles.valeur}>{creance.motif}</Text>
            </View>
          )}
        </View>

        <View style={localStyles.encadre}>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Montant total de la facture</Text>
            <Text style={localStyles.valeur}>{formatMontant(facture.montantTotal)}</Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>Déjà payé à la sortie</Text>
            <Text style={localStyles.valeur}>{formatMontant(creance.montantPayeSortie)}</Text>
          </View>
          <View style={localStyles.ligne}>
            <Text style={localStyles.cle}>SOLDE AUTORISÉ (créance)</Text>
            <Text style={localStyles.valeur}>{formatMontant(creance.montantInitial)}</Text>
          </View>
        </View>

        <Text style={localStyles.forte}>Échéancier de paiement</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.col1}>N°</Text>
            <Text style={styles.col2}>Date d&apos;échéance</Text>
            <Text style={styles.col4}>Montant à payer</Text>
            <Text style={styles.col5}>Cumul</Text>
          </View>
          {creance.echeances
            .slice()
            .sort((a: any, b: any) => a.ordre - b.ordre)
            .map((echeance: any, index: number, toutes: any[]) => {
              const cumul = toutes
                .slice(0, index + 1)
                .reduce((somme: number, e: any) => somme + e.montant, 0);
              return (
                <View key={echeance.id} style={styles.tableRow}>
                  <Text style={styles.col1}>{echeance.ordre}</Text>
                  <Text style={styles.col2}>{formatDate(echeance.dateEcheance)}</Text>
                  <Text style={styles.col4}>{formatMontant(echeance.montant)}</Text>
                  <Text style={styles.col5}>{formatMontant(cumul)}</Text>
                </View>
              );
            })}
        </View>

        <Text style={localStyles.paragraphe}>
          Solde arrêté à la somme de{" "}
          <Text style={{ fontWeight: "bold" }}>{montantEnLettres(creance.montantInitial)}</Text>.
        </Text>
        <Text style={localStyles.paragraphe}>
          Le client reconnaît devoir ce solde et s&apos;engage à le régler aux dates indiquées. Tout
          retard pourra entraîner une relance de recouvrement. La présente autorisation ne vaut pas
          libération de la dette.
        </Text>

        <View style={localStyles.signatureRow}>
          <View style={localStyles.signatureBox}>
            {or?.signatureChauffeur && (
              <Image
                src={or.signatureChauffeur}
                style={{ height: 40, marginBottom: 4, objectFit: "contain" }}
              />
            )}
            <Text>Signature du client</Text>
          </View>
          <View style={localStyles.signatureBox}>
            {or?.ficheCloture?.signatureAdmin && (
              <Image
                src={or.ficheCloture.signatureAdmin}
                style={{ height: 40, marginBottom: 4, objectFit: "contain" }}
              />
            )}
            <Text>Pour GARAGES CPS MAROUA</Text>
          </View>
        </View>

        <View style={styles.footerContainer} fixed>
          <Image src={CPS2_PATH} style={styles.footerImage} />
          <Text style={styles.footer}>
            CPS MAROUA — Bordereau de sortie avec solde — Facture {facture.numeroFacture} — Généré le{" "}
            {formatDate(new Date())}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
