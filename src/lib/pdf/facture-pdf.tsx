import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import { styles, formatMontant, formatDate, CPS1_PATH, CPS2_PATH } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

const localStyles = StyleSheet.create({
  twoCol: { flexDirection: "row", gap: 16, marginBottom: 8 },
  colHalf: { width: "48%" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
    paddingHorizontal: 4,
  },
  summaryLabel: { fontSize: 10 },
  summaryValue: { fontSize: 10, fontWeight: "bold" },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    paddingTop: 6,
    borderTop: "2 solid #166534",
    paddingHorizontal: 4,
  },
  grandTotalLabel: { fontSize: 13, fontWeight: "bold", color: "#166534" },
  grandTotalValue: { fontSize: 13, fontWeight: "bold", color: "#166534" },
  remainingRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 3, paddingHorizontal: 4 },
  remainingLabel: { fontSize: 10, fontWeight: "bold", color: "#dc2626" },
  remainingValue: { fontSize: 10, fontWeight: "bold", color: "#dc2626" },
  colNum: { width: "7%" },
  colDesign: { width: "43%" },
  colQte: { width: "10%" },
  colPU: { width: "20%" },
  colTot: { width: "20%" },
  statutRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 5, paddingHorizontal: 4 },
  statutLabel: { fontSize: 10, color: "#666" },
  statutValue: { fontSize: 10, fontWeight: "bold" },
  doitBox: {
    border: "0.5 solid #cbd5d1",
    backgroundColor: "#f8faf7",
    padding: 6,
    marginBottom: 8,
  },
  doitLigne: { fontSize: 9, marginBottom: 1 },
  servicesBox: {
    border: "0.5 solid #cbd5d1",
    padding: 6,
    marginBottom: 8,
  },
  servicesTitle: { fontSize: 9.5, fontWeight: "bold", color: "#166534", marginBottom: 3 },
  servicesGrid: { flexDirection: "row", gap: 12 },
  servicesCol: { flex: 1 },
  serviceLigne: { flexDirection: "row", justifyContent: "space-between", fontSize: 8.6, marginBottom: 2 },
  serviceCle: { color: "#6b7280" },
  serviceValeur: { fontWeight: "bold" },
  mots: { fontSize: 9.5, fontStyle: "italic", marginTop: 4, marginBottom: 2, paddingHorizontal: 4 },
  garantie: { fontSize: 9, color: "#374151", marginTop: 4, paddingHorizontal: 4 },
  proformaFlag: { fontSize: 9.5, color: "#b91c1c", textAlign: "center", marginBottom: 4, fontWeight: "bold" },
  compactRow: { flexDirection: "row", borderBottom: "0.5 solid #ddd", padding: 3 },
  compactHeader: { flexDirection: "row", backgroundColor: "#166534", color: "white", padding: 4, fontWeight: "bold" },
});

function BlocDoit({ texte }: { texte: string }) {
  return (
    <View style={localStyles.doitBox}>
      {texte.split("\n").map((ligne, index) => (
        <Text key={`doit-${index}`} style={localStyles.doitLigne}>
          {ligne}
        </Text>
      ))}
    </View>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function FacturePdf({ data }: { data: any }) {
  const facture = data;
  const or = facture.ordreReparation;
  const client = facture.client ?? {};
  const vehicle = or?.vehicle;
  const interventions = or?.interventions || [];
  const picklists = or?.picklists || [];
  const proforma = facture.statut === "PROFORMA";

  const allParts: any[] = [];
  for (const picklist of picklists) {
    for (const item of picklist.items || []) {
      allParts.push(item);
    }
  }

  const totalHeures = picklists.reduce(
    (somme: number, pk: any) =>
      somme + (pk.items || []).reduce((s: number, item: any) => s + Number(item.heuresMainOeuvre || 0), 0),
    0
  );

  const montantHT = facture.montantTotal;
  const tva = client.tvaPourcent ? Math.round((montantHT * client.tvaPourcent) / 100) : 0;
  const retenue = client.retenuePourcent ? Math.round((montantHT * client.retenuePourcent) / 100) : 0;
  const netAPayer = montantHT + tva - retenue;
  const libelleRetenue = client.libelleRetenue || "IR";

  return (
    <Document>
      <Page size="A4" style={[styles.page, { paddingTop: 6, paddingBottom: 72 }]}>
        <Image src={CPS1_PATH} style={[styles.headerImage, { maxHeight: 54, marginBottom: 5 }]} />
        <Text style={[styles.brandName, { fontSize: 12 }]}>GARAGES CPS MAROUA</Text>
        <Text style={[styles.brandLine, { fontSize: 8, marginBottom: 2 }]}>Centre Polytechnique du Sahel (Sarl) - Maroua</Text>
        <View style={styles.header}>
          <Text style={styles.title}>{proforma ? "Facture proforma" : "Facture"}</Text>
          <Text style={styles.subtitle}>N° {facture.numeroFacture}</Text>
        </View>
        {proforma && (
          <Text style={localStyles.proformaFlag}>
            DOCUMENT PROVISOIRE — NE VAUT PAS FACTURE DÉFINITIVE
          </Text>
        )}

        {/* Mentions DOIT du client (sociétés) */}
        {client.doitMentions && <BlocDoit texte={client.doitMentions} />}

        <View style={localStyles.twoCol}>
          <View style={localStyles.colHalf}>
            <Text style={styles.sectionTitle}>Client</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Nom :</Text>
              <Text style={styles.value}>
                {client.nom} {client.prenom}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Téléphone :</Text>
              <Text style={styles.value}>{client.telephone}</Text>
            </View>
            {client.adresse && (
              <View style={styles.row}>
                <Text style={styles.label}>Adresse :</Text>
                <Text style={styles.value}>{client.adresse}</Text>
              </View>
            )}
            <View style={styles.row}>
              <Text style={styles.label}>OR :</Text>
              <Text style={styles.value}>{or?.numeroOR}</Text>
            </View>
          </View>

          <View style={localStyles.colHalf}>
            <Text style={styles.sectionTitle}>Véhicule</Text>
            {vehicle && (
              <>
                <View style={styles.row}>
                  <Text style={styles.label}>Matricule :</Text>
                  <Text style={styles.value}>{vehicle.matricule}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Marque :</Text>
                  <Text style={styles.value}>
                    {vehicle.marque} {vehicle.modele}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Kilométrage :</Text>
                  <Text style={styles.value}>{or?.kilometrage} km</Text>
                </View>
              </>
            )}
            <View style={styles.row}>
              <Text style={styles.label}>Date :</Text>
              <Text style={styles.value}>{formatDate(facture.dateEmission)}</Text>
            </View>
          </View>
        </View>

        {/* Bloc « informations sur les services rendus » */}
        {client.afficherServices && (
          <View style={localStyles.servicesBox}>
            <Text style={localStyles.servicesTitle}>INFORMATION SUR LES SERVICES RENDUS</Text>
            <View style={localStyles.servicesGrid}>
              <View style={localStyles.servicesCol}>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Net à payer</Text>
                  <Text style={localStyles.serviceValeur}>{formatMontant(netAPayer)}</Text>
                </View>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Mode de paiement</Text>
                  <Text style={localStyles.serviceValeur}>
                    {client.modePaiement || "Espèces / virement / Orange Money"}
                  </Text>
                </View>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Date limite de paiement</Text>
                  <Text style={localStyles.serviceValeur}>{client.delaiPaiement || "—"}</Text>
                </View>
              </View>
              <View style={localStyles.servicesCol}>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Date d&apos;entrée au garage</Text>
                  <Text style={localStyles.serviceValeur}>{or?.dateEntree ? formatDate(or.dateEntree) : "—"}</Text>
                </View>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Date de sortie</Text>
                  <Text style={localStyles.serviceValeur}>{or?.dateSortie ? formatDate(or.dateSortie) : "—"}</Text>
                </View>
                <View style={localStyles.serviceLigne}>
                  <Text style={localStyles.serviceCle}>Total heures prestées</Text>
                  <Text style={localStyles.serviceValeur}>{totalHeures} h</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Détail ou global */}
        {client.afficherDetail === false ? (
          <View style={[styles.section, { marginBottom: 7 }]}>
            <Text style={styles.sectionTitle}>Détail des prestations</Text>
            <View style={styles.table}>
              <View style={localStyles.compactHeader}>
                <Text style={localStyles.colNum}>#</Text>
                <Text style={localStyles.colDesign}>Désignation</Text>
                <Text style={localStyles.colTot}>Total</Text>
              </View>
              <View style={localStyles.compactRow}>
                <Text style={localStyles.colNum}>1</Text>
                <Text style={localStyles.colDesign}>Pièces détachées</Text>
                <Text style={localStyles.colTot}>{formatMontant(facture.montantPieces)}</Text>
              </View>
              <View style={localStyles.compactRow}>
                <Text style={localStyles.colNum}>2</Text>
                <Text style={localStyles.colDesign}>Main-d&apos;œuvre</Text>
                <Text style={localStyles.colTot}>{formatMontant(facture.montantMainOeuvre)}</Text>
              </View>
            </View>
          </View>
        ) : (
          <>
            {allParts.length > 0 && (
              <View style={[styles.section, { marginBottom: 7 }]}>
                <Text style={styles.sectionTitle}>Pièces</Text>
                <View style={styles.table}>
                  <View style={localStyles.compactHeader}>
                    <Text style={localStyles.colNum}>#</Text>
                    <Text style={localStyles.colDesign}>Désignation</Text>
                    <Text style={localStyles.colQte}>Quantité</Text>
                    <Text style={localStyles.colPU}>Prix unitaire</Text>
                    <Text style={localStyles.colTot}>Total</Text>
                  </View>
                  {allParts.map((item: any, index: number) => (
                    <View key={`part-${item.id}-${index}`} style={styles.tableRow}>
                      <Text style={localStyles.colNum}>{index + 1}</Text>
                      <Text style={localStyles.colDesign}>{item.piece?.designation || "-"}</Text>
                      <Text style={localStyles.colQte}>{item.quantite}</Text>
                      <Text style={localStyles.colPU}>{formatMontant(item.prixUnitaire)}</Text>
                      <Text style={localStyles.colTot}>
                        {formatMontant(item.quantite * item.prixUnitaire)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {interventions.length > 0 && (
              <View style={[styles.section, { marginBottom: 7 }]}>
                <Text style={styles.sectionTitle}>Main d&apos;œuvre</Text>
                <View style={styles.table}>
                  <View style={localStyles.compactHeader}>
                    <Text style={styles.col1}>#</Text>
                    <Text style={styles.col2}>Description</Text>
                    <Text style={styles.col3}>Heures</Text>
                    <Text style={styles.col4}>Taux horaire</Text>
                    <Text style={styles.col5}>Total</Text>
                  </View>
                  {interventions.map((intervention: any, index: number) => {
                    const hours = Number(intervention.heuresTravail);
                    const rate = intervention.tauxHoraire;
                    return (
                      <View key={intervention.id} style={styles.tableRow}>
                        <Text style={styles.col1}>{index + 1}</Text>
                        <Text style={styles.col2}>{intervention.description}</Text>
                        <Text style={styles.col3}>{hours}h</Text>
                        <Text style={styles.col4}>{formatMontant(rate)}</Text>
                        <Text style={styles.col5}>{formatMontant(Math.round(hours * rate))}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </>
        )}

        {/* Récapitulatif financier */}
        <View style={[styles.section, { marginBottom: 7 }]}>
          <Text style={styles.sectionTitle}>Récapitulatif</Text>
          <View style={localStyles.summaryRow}>
            <Text style={localStyles.summaryLabel}>Total Pièces :</Text>
            <Text style={localStyles.summaryValue}>{formatMontant(facture.montantPieces)}</Text>
          </View>
          <View style={localStyles.summaryRow}>
            <Text style={localStyles.summaryLabel}>Total Main d&apos;œuvre :</Text>
            <Text style={localStyles.summaryValue}>{formatMontant(facture.montantMainOeuvre)}</Text>
          </View>
          <View style={localStyles.summaryRow}>
            <Text style={localStyles.summaryLabel}>MONTANT HT :</Text>
            <Text style={localStyles.summaryValue}>{formatMontant(montantHT)}</Text>
          </View>
          {tva > 0 && (
            <View style={localStyles.summaryRow}>
              <Text style={localStyles.summaryLabel}>TVA ({String(client.tvaPourcent).replace(".", ",")} %) :</Text>
              <Text style={localStyles.summaryValue}>{formatMontant(tva)}</Text>
            </View>
          )}
          {retenue > 0 && (
            <View style={localStyles.summaryRow}>
              <Text style={localStyles.summaryLabel}>
                {libelleRetenue} ({String(client.retenuePourcent).replace(".", ",")} %) :
              </Text>
              <Text style={localStyles.summaryValue}>- {formatMontant(retenue)}</Text>
            </View>
          )}
          <View style={localStyles.grandTotalRow}>
            <Text style={localStyles.grandTotalLabel}>
              {proforma ? "NET À PAYER (PROFORMA) :" : "NET À PAYER :"}
            </Text>
            <Text style={localStyles.grandTotalValue}>{formatMontant(netAPayer)}</Text>
          </View>
          {!proforma && (
            <>
              <View style={localStyles.summaryRow}>
                <Text style={localStyles.summaryLabel}>Montant payé :</Text>
                <Text style={localStyles.summaryValue}>{formatMontant(facture.montantPaye)}</Text>
              </View>
              {facture.montantRestant > 0 && (
                <View style={localStyles.remainingRow}>
                  <Text style={localStyles.remainingLabel}>Reste à payer :</Text>
                  <Text style={localStyles.remainingValue}>{formatMontant(facture.montantRestant)}</Text>
                </View>
              )}
            </>
          )}
          <View style={localStyles.statutRow}>
            <Text style={localStyles.statutLabel}>Statut :</Text>
            <Text style={localStyles.statutValue}>
              {proforma
                ? "PROFORMA (provisoire)"
                : facture.statut === "PAYEE"
                  ? "Payée"
                  : "En attente de paiement"}
            </Text>
          </View>
        </View>

        <Text style={localStyles.mots}>
          Arrêté la présente {proforma ? "facture proforma" : "facture"} à la somme de :{" "}
          {montantEnLettres(netAPayer)}.
        </Text>
        {client.garantie && <Text style={localStyles.garantie}>{client.garantie}</Text>}

        <View style={[styles.signatureArea, { marginTop: 8 }]}>
          <View style={styles.signatureBox}>
            {or?.signatureChauffeur && (
              <Image src={or.signatureChauffeur} style={styles.signatureImage} />
            )}
            <Text>Signature Client</Text>
          </View>
          <View style={styles.signatureBox}>
            {or?.ficheCloture?.signatureAdmin && (
              <Image src={or.ficheCloture.signatureAdmin} style={styles.signatureImage} />
            )}
            <Text>Signature CPS MAROUA</Text>
          </View>
        </View>

        <View style={styles.footerContainer} fixed>
          <Image src={CPS2_PATH} style={styles.footerImage} />
          <Text style={styles.footer}>
            CPS MAROUA — {proforma ? "Facture proforma" : "Facture"} {facture.numeroFacture} — Généré le{" "}
            {formatDate(new Date())}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
