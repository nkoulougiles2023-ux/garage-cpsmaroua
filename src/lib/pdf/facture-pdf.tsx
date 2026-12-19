import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatDate, formatMontant } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";
import { calculerFacture } from "@/lib/utils/facture-calcul";
import { TAUX_HORAIRE_MAIN_OEUVRE } from "@/lib/constants";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  proforma: { fontSize: 8.4, color: "#8a1c1c", textAlign: "center", fontFamily: "Helvetica-Bold", letterSpacing: 0.3, marginTop: -4, marginBottom: 6 },
  doit: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  doitTexte: { fontSize: 8.3, lineHeight: 1.4 },
  grilleInfo: { flexDirection: "row", columnGap: 8 },
  boite: { flex: 1, borderWidth: 0.8, borderColor: couleurs.filet, padding: 12 },
  boiteCompact: { padding: 5 },
  surtitre: { fontSize: 8.6, fontFamily: "Helvetica-Bold", color: VERT_CPS, letterSpacing: 0.45, marginBottom: 6, paddingBottom: 3, borderBottomWidth: 0.6, borderBottomColor: "#b8b5ac" },
  nom: { fontSize: 10.6, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  texte: { fontSize: 9.2, lineHeight: 1.5 },
  texteGras: { fontSize: 9.2, lineHeight: 1.5, fontFamily: "Helvetica-Bold" },
  carte: { borderWidth: 0.8, borderColor: couleurs.filet, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: "#fafaf8" },
  sectionTitre: { fontSize: 10.2, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.35, color: VERT_CPS, borderBottomWidth: 0.8, borderBottomColor: VERT_CPS, paddingBottom: 4, marginBottom: 7 },
  sectionTitreCompact: { fontSize: 9.2, paddingBottom: 3, marginBottom: 5 },
  servicesGrille: { flexDirection: "row", columnGap: 22 },
  servicesCol: { flex: 1 },
  serviceLigne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  serviceCle: { fontSize: 8.2, color: couleurs.gris },
  serviceValeur: { fontSize: 8.6, fontFamily: "Helvetica-Bold" },
  table: { borderWidth: 0.8, borderColor: couleurs.filet },
  thead: { flexDirection: "row", backgroundColor: "#ececea", borderBottomWidth: 0.8, borderBottomColor: couleurs.filet, paddingVertical: 7, paddingHorizontal: 6 },
  theadCompact: { paddingVertical: 2.5 },
  tr: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: "#999999", paddingVertical: 9, paddingHorizontal: 6, minHeight: 27 },
  trCompact: { paddingVertical: 0.8, minHeight: 8 },
  th: { fontSize: 8.3, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 9.3, lineHeight: 1.35 },
  tdCompact: { fontSize: 6.4 },
  colNum: { width: "5%" },
  colDes: { width: "41%" },
  colRef: { width: "14%" },
  colQte: { width: "10%", textAlign: "center" },
  colPU: { width: "15%", textAlign: "right" },
  colTot: { width: "15%", textAlign: "right" },
  colHeures: { width: "10%", textAlign: "center" },
  colTaux: { width: "16%", textAlign: "right" },
  bas: { flexDirection: "row", columnGap: 10 },
  basTexte: { flex: 1 },
  mots: { fontSize: 9.4, fontStyle: "italic", lineHeight: 1.6 },
  motsCompact: { fontSize: 8.6, lineHeight: 1.45 },
  garantie: { fontSize: 8.9, color: couleurs.gris, lineHeight: 1.5, marginTop: 6 },
  statut: { fontSize: 8.9, color: couleurs.gris, marginTop: 5 },
  statutFort: { fontFamily: "Helvetica-Bold", color: couleurs.encre },
  totaux: { width: 270, borderWidth: 0.8, borderColor: couleurs.filet },
  totalLigne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, paddingHorizontal: 9, borderBottomWidth: 0.4, borderBottomColor: "#bbbbbb" },
  totalLigneForte: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, paddingHorizontal: 9, backgroundColor: VERT_CPS },
  totalLigneCompact: { paddingVertical: 3 },
  totalLigneForteCompact: { paddingVertical: 4 },
  totalLabel: { fontSize: 9, color: couleurs.gris },
  totalValeur: { fontSize: 9.4, fontFamily: "Helvetica-Bold" },
  totalLabelForte: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#ffffff", letterSpacing: 0.2 },
  totalValeurForte: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  resteLabel: { fontSize: 8.4, fontFamily: "Helvetica-Bold", color: "#b33834" },
  resteValeur: { fontSize: 8.7, fontFamily: "Helvetica-Bold", color: "#b33834" },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
  reglement: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  reglementCompact: { paddingVertical: 4, paddingHorizontal: 7 },
  reglementTitre: { fontSize: 10.2, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.35, color: VERT_CPS, borderBottomWidth: 0.8, borderBottomColor: VERT_CPS, paddingBottom: 4, marginBottom: 7 },
  reglementTitreCompact: { fontSize: 8.6, paddingBottom: 2, marginBottom: 3 },
  reglementGrille: { flexDirection: "row", columnGap: 28 },
  reglementCol: { flex: 1 },
  reglementLigne: { marginBottom: 8 },
  reglementLigneCompact: { marginBottom: 2 },
  reglementCle: { fontSize: 7.8, color: couleurs.gris, textTransform: "uppercase", letterSpacing: 0.25, marginBottom: 2 },
  reglementValeur: { fontSize: 9.4, fontFamily: "Helvetica-Bold" },
  reglementCleCompact: { fontSize: 6.8, marginBottom: 0.5 },
  reglementValeurCompact: { fontSize: 8 },
  noteVide: { fontSize: 8.5, color: couleurs.gris, fontStyle: "italic" },
});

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
    for (const item of picklist.items || []) allParts.push(item);
  }

  const totalHeures = picklists.reduce(
    (somme: number, pk: any) =>
      somme +
      (pk.items || []).reduce(
        (sousTotal: number, item: any) => sousTotal + Number(item.heuresMainOeuvre || 0),
        0
      ),
    0
  );

  const calcul = calculerFacture({
    formule: client.formuleFacturation,
    montantTotal: facture.montantTotal,
    tvaPourcent: client.tvaPourcent,
    retenuePourcent: client.retenuePourcent,
    libelleRetenue: client.libelleRetenue,
  });
  const netAPayer = calcul.netAPayer;
  const nomClient = `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—";
  const compact = allParts.length + interventions.length > 6;
  const styleTr = compact ? [s.tr, s.trCompact] : [s.tr];
  const tdStyle = (...extra: any[]) => [s.td, ...(compact ? [s.tdCompact] : []), ...extra];
  const theadStyle = compact ? [s.thead, s.theadCompact] : s.thead;
  const totalLigneStyle = compact ? [s.totalLigne, s.totalLigneCompact] : s.totalLigne;
  const totalLigneForteStyle = compact ? [s.totalLigneForte, s.totalLigneForteCompact] : s.totalLigneForte;
  const sectionTitreStyle = compact ? [s.sectionTitre, s.sectionTitreCompact] : s.sectionTitre;
  const reglementTitreStyle = compact ? [s.reglementTitre, s.reglementTitreCompact] : s.reglementTitre;
  const reglementLigneStyle = compact ? [s.reglementLigne, s.reglementLigneCompact] : s.reglementLigne;
  const reglementLigneDerniereStyle = compact
    ? [s.reglementLigne, s.reglementLigneCompact, { marginBottom: 0 }]
    : [s.reglementLigne, { marginBottom: 0 }];
  const reglementCleStyle = compact ? [s.reglementCle, s.reglementCleCompact] : s.reglementCle;
  const reglementValeurStyle = compact ? [s.reglementValeur, s.reglementValeurCompact] : s.reglementValeur;
  const details = client.afficherDetail !== false;

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <View>
            <EnteteDocument
              titre={proforma ? "FACTURE PROFORMA" : "FACTURE"}
              reference={`N° ${facture.numeroFacture} · OR ${or?.numeroOR ?? "—"}`}
              date={facture.dateEmission ? formatDate(facture.dateEmission) : null}
            />
            {proforma ? (
              <Text style={s.proforma}>DOCUMENT PROVISOIRE — NE VAUT PAS FACTURE DÉFINITIVE</Text>
            ) : null}
          </View>

          {client.doitMentions ? (
            <View style={s.doit}>
              <Text style={s.doitTexte}>{client.doitMentions}</Text>
            </View>
          ) : null}

          <View style={s.grilleInfo}>
            <View style={compact ? [s.boite, s.boiteCompact] : s.boite}>
              <Text style={s.surtitre}>CLIENT</Text>
              <Text style={s.nom}>{nomClient}</Text>
              {client.telephone ? <Text style={s.texte}>Tél. : {client.telephone}</Text> : null}
              {client.adresse ? <Text style={s.texte}>Adresse : {client.adresse}</Text> : null}
              <Text style={s.texte}>Dossier : {or?.numeroOR ?? "—"}</Text>
            </View>
            <View style={compact ? [s.boite, s.boiteCompact] : s.boite}>
              <Text style={s.surtitre}>VÉHICULE</Text>
              <Text style={[s.texteGras, { marginBottom: 2 }]}>
                {vehicle ? `${vehicle.marque} ${vehicle.modele}` : "—"}
              </Text>
              <Text style={s.texte}>Immat. : {vehicle?.matricule ?? "—"}</Text>
              <Text style={s.texte}>Kilométrage : {or?.kilometrage != null ? `${Number(or.kilometrage).toLocaleString("fr-FR")} km` : "—"}</Text>
              <Text style={s.texte}>Entrée : {or?.dateEntree ? formatDate(or.dateEntree) : "—"}</Text>
            </View>
          </View>

          {client.afficherServices ? (
            <View style={s.carte}>
              <Text style={sectionTitreStyle}>Informations sur les services rendus</Text>
              <View style={s.servicesGrille}>
                <View style={s.servicesCol}>
                  <View style={s.serviceLigne}><Text style={s.serviceCle}>Net à payer</Text><Text style={s.serviceValeur}>{formatMontant(netAPayer)}</Text></View>
                  <View style={s.serviceLigne}><Text style={s.serviceCle}>Mode de paiement</Text><Text style={s.serviceValeur}>{client.modePaiement || "Espèces / virement / Orange Money"}</Text></View>
                  <View style={[s.serviceLigne, { marginBottom: 0 }]}><Text style={s.serviceCle}>Date limite de paiement</Text><Text style={s.serviceValeur}>{client.delaiPaiement || "—"}</Text></View>
                </View>
                <View style={s.servicesCol}>
                  <View style={s.serviceLigne}><Text style={s.serviceCle}>Date d&apos;entrée au garage</Text><Text style={s.serviceValeur}>{or?.dateEntree ? formatDate(or.dateEntree) : "—"}</Text></View>
                  <View style={s.serviceLigne}><Text style={s.serviceCle}>Date de sortie</Text><Text style={s.serviceValeur}>{or?.dateSortie ? formatDate(or.dateSortie) : "—"}</Text></View>
                  <View style={[s.serviceLigne, { marginBottom: 0 }]}><Text style={s.serviceCle}>Total heures prestées</Text><Text style={s.serviceValeur}>{totalHeures} h</Text></View>
                </View>
              </View>
            </View>
          ) : null}

          <View>
            <Text style={sectionTitreStyle}>Détail des prestations</Text>
            {!details ? (
              <View style={s.table}>
                <View style={theadStyle}>
                  <Text style={[s.th, s.colNum]}>#</Text>
                  <Text style={[s.th, { flex: 1 }]}>Désignation</Text>
                  <Text style={[s.th, s.colTot]}>Total</Text>
                </View>
                <View style={styleTr}><Text style={tdStyle(s.colNum)}>1</Text><Text style={tdStyle({ flex: 1 })}>Pièces détachées</Text><Text style={tdStyle(s.colTot)}>{formatMontant(facture.montantPieces)}</Text></View>
                <View style={styleTr}><Text style={tdStyle(s.colNum)}>2</Text><Text style={tdStyle({ flex: 1 })}>Main-d&apos;œuvre</Text><Text style={tdStyle(s.colTot)}>{formatMontant(facture.montantMainOeuvre)}</Text></View>
              </View>
            ) : (
              <View>
                {allParts.length > 0 ? (
                  <View style={[s.table, { marginBottom: 7 }]}>
                    <View style={theadStyle}>
                      <Text style={[s.th, s.colNum]}>#</Text>
                      <Text style={[s.th, s.colDes]}>Désignation</Text>
                      <Text style={[s.th, s.colRef]}>Référence</Text>
                      <Text style={[s.th, s.colQte]}>Qté</Text>
                      <Text style={[s.th, s.colPU]}>Prix unitaire</Text>
                      <Text style={[s.th, s.colTot]}>Total</Text>
                    </View>
                    {allParts.map((item: any, index: number) => (
                      <View key={`part-${item.id}-${index}`} style={styleTr} wrap={false}>
                        <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                        <Text style={tdStyle(s.colDes)}>{item.piece?.designation || "—"}</Text>
                        <Text style={tdStyle(s.colRef)}>{item.piece?.reference || "—"}</Text>
                        <Text style={tdStyle(s.colQte)}>{item.quantite}</Text>
                        <Text style={tdStyle(s.colPU)}>{formatMontant(item.prixUnitaire)}</Text>
                        <Text style={tdStyle(s.colTot)}>{formatMontant(Number(item.quantite) * Number(item.prixUnitaire))}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {interventions.length > 0 ? (
                  <View style={s.table}>
                    <View style={theadStyle}>
                      <Text style={[s.th, s.colNum]}>#</Text>
                      <Text style={[s.th, s.colDes]}>Description</Text>
                      <Text style={[s.th, s.colHeures]}>Heures</Text>
                      <Text style={[s.th, s.colTaux]}>Taux horaire</Text>
                      <Text style={[s.th, s.colTot]}>Total</Text>
                    </View>
                    {interventions.map((intervention: any, index: number) => {
                      const hours = Number(intervention.heuresTravail) || 0;
                      const rate = Number(intervention.tauxHoraire) || TAUX_HORAIRE_MAIN_OEUVRE;
                      return (
                        <View key={intervention.id ?? index} style={styleTr} wrap={false}>
                          <Text style={tdStyle(s.colNum)}>{index + 1}</Text>
                          <Text style={tdStyle(s.colDes)}>{intervention.description || "—"}</Text>
                          <Text style={tdStyle(s.colHeures)}>{hours} h</Text>
                          <Text style={tdStyle(s.colTaux)}>{formatMontant(rate)}</Text>
                          <Text style={tdStyle(s.colTot)}>{formatMontant(Math.round(hours * rate))}</Text>
                        </View>
                      );
                    })}
                  </View>
                ) : null}
                {allParts.length === 0 && interventions.length === 0 ? (
                  <View style={s.table}>
                    <View style={theadStyle}>
                      <Text style={[s.th, s.colNum]}>#</Text>
                      <Text style={[s.th, s.colDes]}>Description</Text>
                      <Text style={[s.th, s.colHeures]}>Heures</Text>
                      <Text style={[s.th, s.colTaux]}>Taux horaire</Text>
                      <Text style={[s.th, s.colTot]}>Total</Text>
                    </View>
                    <View style={styleTr}>
                      <Text style={tdStyle(s.colNum)}>1</Text>
                      <Text style={tdStyle(s.colDes)}>Main d&apos;œuvre (forfait)</Text>
                      <Text style={tdStyle(s.colHeures)}>—</Text>
                      <Text style={tdStyle(s.colTaux)}>—</Text>
                      <Text style={tdStyle(s.colTot)}>{formatMontant(facture.montantMainOeuvre)}</Text>
                    </View>
                  </View>
                ) : null}
                {allParts.length > 0 && interventions.length === 0 ? (
                  <View style={[s.table, { marginTop: 7 }]}>
                    <View style={theadStyle}>
                      <Text style={[s.th, s.colNum]}>#</Text>
                      <Text style={[s.th, s.colDes]}>Description</Text>
                      <Text style={[s.th, s.colHeures]}>Heures</Text>
                      <Text style={[s.th, s.colTaux]}>Taux horaire</Text>
                      <Text style={[s.th, s.colTot]}>Total</Text>
                    </View>
                    <View style={styleTr}>
                      <Text style={tdStyle(s.colNum)}>1</Text>
                      <Text style={tdStyle(s.colDes)}>Main d&apos;œuvre (forfait)</Text>
                      <Text style={tdStyle(s.colHeures)}>—</Text>
                      <Text style={tdStyle(s.colTaux)}>—</Text>
                      <Text style={tdStyle(s.colTot)}>{formatMontant(facture.montantMainOeuvre)}</Text>
                    </View>
                  </View>
                ) : null}
              </View>
            )}
          </View>

          <View style={s.bas}>
            <View style={s.basTexte}>
              <Text style={compact ? [s.mots, s.motsCompact] : s.mots}>
                Arrêté la présente {proforma ? "facture proforma" : "facture"} à la somme de :{" "}
                {montantEnLettres(netAPayer)}.
              </Text>
              {client.garantie ? <Text style={s.garantie}>{client.garantie}</Text> : null}
              {compact ? (
                <Text style={[s.statut, { marginTop: 5 }]}>
                  Règlement : {client.modePaiement || "Espèces / virement"} · Échéance :{" "}
                  {facture.dateEcheance ? formatDate(facture.dateEcheance) : "—"} · Statut :{" "}
                  {proforma
                    ? "Proforma (provisoire)"
                    : facture.statut === "PAYEE"
                      ? "Payée"
                      : "En attente de paiement"}
                </Text>
              ) : null}
            </View>
            <View style={s.totaux}>
              <View style={totalLigneStyle}>
                <Text style={s.totalLabel}>Total pièces</Text>
                <Text style={s.totalValeur}>{formatMontant(facture.montantPieces)}</Text>
              </View>
              <View style={totalLigneStyle}>
                <Text style={s.totalLabel}>Total main d&apos;œuvre</Text>
                <Text style={s.totalValeur}>{formatMontant(facture.montantMainOeuvre)}</Text>
              </View>
              {calcul.lignes.map((ligne, index) => (
                <View key={`ligne-${index}`} style={ligne.forte ? totalLigneForteStyle : totalLigneStyle}>
                  <Text style={ligne.forte ? s.totalLabelForte : s.totalLabel}>
                    {ligne.label === "NET À PAYER" && proforma ? "NET À PAYER (PROFORMA)" : ligne.label}
                  </Text>
                  <Text style={ligne.forte ? s.totalValeurForte : s.totalValeur}>
                    {ligne.negatif ? "- " : ""}
                    {formatMontant(ligne.montant)}
                  </Text>
                </View>
              ))}
              {!proforma ? (
                <>
                  <View style={totalLigneStyle}>
                    <Text style={s.totalLabel}>Montant payé</Text>
                    <Text style={s.totalValeur}>{formatMontant(facture.montantPaye)}</Text>
                  </View>
                  {facture.montantRestant > 0 ? (
                    <View style={totalLigneStyle}>
                      <Text style={s.resteLabel}>Reste à payer</Text>
                      <Text style={s.resteValeur}>{formatMontant(facture.montantRestant)}</Text>
                    </View>
                  ) : null}
                </>
              ) : null}
            </View>
          </View>

          {!compact ? (
          <View style={s.reglement}>
            <Text style={reglementTitreStyle}>Règlement</Text>
            <View style={s.reglementGrille}>
              <View style={s.reglementCol}>
                <View style={reglementLigneStyle}>
                  <Text style={reglementCleStyle}>Mode de paiement</Text>
                  <Text style={reglementValeurStyle}>{client.modePaiement || "Espèces / virement"}</Text>
                </View>
                <View style={reglementLigneStyle}>
                  <Text style={reglementCleStyle}>Date d&apos;échéance</Text>
                  <Text style={reglementValeurStyle}>{facture.dateEcheance ? formatDate(facture.dateEcheance) : "—"}</Text>
                </View>
                <View style={reglementLigneDerniereStyle}>
                  <Text style={reglementCleStyle}>Date d&apos;émission</Text>
                  <Text style={reglementValeurStyle}>{facture.dateEmission ? formatDate(facture.dateEmission) : "—"}</Text>
                </View>
              </View>
              <View style={s.reglementCol}>
                {!proforma ? (
                  <>
                    <View style={reglementLigneStyle}>
                      <Text style={reglementCleStyle}>Montant payé</Text>
                      <Text style={reglementValeurStyle}>{formatMontant(facture.montantPaye)}</Text>
                    </View>
                    <View style={reglementLigneStyle}>
                      <Text style={reglementCleStyle}>Reste à payer</Text>
                      <Text
                        style={[
                          s.reglementValeur,
                          compact ? s.reglementValeurCompact : {},
                          facture.montantRestant > 0 ? { color: "#b33834" } : {},
                        ]}
                      >
                        {formatMontant(facture.montantRestant)}
                      </Text>
                    </View>
                  </>
                ) : (
                  <Text style={s.texte}>Document provisoire — ne vaut pas encaissement.</Text>
                )}
                <View style={reglementLigneDerniereStyle}>
                  <Text style={reglementCleStyle}>Statut</Text>
                  <Text style={reglementValeurStyle}>
                    {proforma
                      ? "Proforma (provisoire)"
                      : facture.statut === "PAYEE"
                        ? "Payée"
                        : "En attente de paiement"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          ) : null}

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="SIGNATURE CLIENT"
              nom={nomClient}
              signature={or?.signatureChauffeur}
              compact={compact}
            />
            <BlocSignature
              titre="SIGNATURE CPS MAROUA"
              nom="Le Directeur"
              signature={or?.ficheCloture?.signatureAdmin}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
