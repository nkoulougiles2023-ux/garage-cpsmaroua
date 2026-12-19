import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./cps/kit";
import { formatDate, formatMontant } from "./shared-styles";
import { montantEnLettres } from "@/lib/utils/montant-lettres";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  paragraphe: { fontSize: 9.3, lineHeight: 1.62, textAlign: "justify" },
  carte: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 10,
    paddingTop: 7,
    paddingBottom: 5,
    backgroundColor: "#fafaf8",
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
  infoGrille: { flexDirection: "row", columnGap: 20 },
  infoCol: { flex: 1 },
  ligne: { flexDirection: "row", marginBottom: 4, alignItems: "flex-start" },
  label: { width: 108, fontSize: 7.9, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 8.7, fontFamily: "Helvetica-Bold" },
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
  solde: {
    width: "100%",
    borderWidth: 0.8,
    borderColor: couleurs.filet,
  },
  soldeLigne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderBottomWidth: 0.4,
    borderBottomColor: "#bbbbbb",
  },
  soldeLabel: { fontSize: 8.8, color: couleurs.gris },
  soldeValeur: { fontSize: 9.2, fontFamily: "Helvetica-Bold" },
  soldeForte: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 9,
    backgroundColor: VERT_CPS,
  },
  soldeForteLabel: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#ffffff", letterSpacing: 0.35 },
  soldeForteValeur: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#ffffff" },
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
  th: { fontSize: 7.8, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.2 },
  td: { fontSize: 8.7 },
  colNum: { width: "8%" },
  colDate: { width: "34%" },
  colMontant: { width: "30%", textAlign: "right" },
  colCumul: { width: "28%", textAlign: "right" },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
  vide: { fontSize: 8.5, color: couleurs.gris, fontStyle: "italic" },
});

export function BordereauSortiePdf({ data }: { data: any }) {
  const creance = data;
  const facture = creance.facture;
  const or = creance.ordreReparation;
  const client = creance.client ?? {};
  const vehicle = or?.vehicle;
  const echeances = (creance.echeances ?? []).slice().sort((a: any, b: any) => a.ordre - b.ordre);

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="BORDEREAU DE SORTIE AVEC SOLDE"
            reference={`Facture N° ${facture.numeroFacture} · OR ${or?.numeroOR ?? "—"}`}
            date={creance.dateSortie ? formatDate(creance.dateSortie) : null}
          />

          <Text style={s.paragraphe}>
            Le véhicule désigné ci-dessous est autorisé à quitter l&apos;atelier alors que le solde de
            la facture n&apos;est pas entièrement réglé. Le client s&apos;engage à payer le solde selon
            l&apos;échéancier ci-après.
          </Text>

          <View style={s.carte}>
            <Text style={s.carteTitre}>Client, véhicule et sortie</Text>
            <View style={s.infoGrille}>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Client</Text><Text style={s.valeur}>{`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Téléphone</Text><Text style={s.valeur}>{client.telephone || "—"}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Véhicule</Text><Text style={s.valeur}>{vehicle ? `${vehicle.marque} ${vehicle.modele}` : "—"}</Text></View>
              </View>
              <View style={s.infoCol}>
                <View style={s.ligne}><Text style={s.label}>Immatriculation</Text><Text style={s.valeur}>{vehicle?.matricule ?? "—"}</Text></View>
                <View style={s.ligne}><Text style={s.label}>Date de sortie</Text><Text style={s.valeur}>{creance.dateSortie ? formatDate(creance.dateSortie) : "—"}</Text></View>
                <View style={[s.ligne, { marginBottom: 0 }]}><Text style={s.label}>Motif</Text><Text style={s.valeur}>{creance.motif || "—"}</Text></View>
              </View>
            </View>
          </View>

          <View style={s.solde}>
            <View style={s.soldeLigne}>
              <Text style={s.soldeLabel}>Montant total de la facture</Text>
              <Text style={s.soldeValeur}>{formatMontant(facture.montantTotal)}</Text>
            </View>
            <View style={s.soldeLigne}>
              <Text style={s.soldeLabel}>Déjà payé à la sortie</Text>
              <Text style={s.soldeValeur}>{formatMontant(creance.montantPayeSortie)}</Text>
            </View>
            <View style={s.soldeForte}>
              <Text style={s.soldeForteLabel}>SOLDE AUTORISÉ (CRÉANCE)</Text>
              <Text style={s.soldeForteValeur}>{formatMontant(creance.montantInitial)}</Text>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Échéancier de paiement</Text>
            <View style={s.table}>
              <View style={s.thead}>
                <Text style={[s.th, s.colNum]}>N°</Text>
                <Text style={[s.th, s.colDate]}>Date d&apos;échéance</Text>
                <Text style={[s.th, s.colMontant]}>Montant à payer</Text>
                <Text style={[s.th, s.colCumul]}>Cumul</Text>
              </View>
              {echeances.length === 0 ? (
                <View style={s.tr}><Text style={s.vide}>Aucune échéance programmée.</Text></View>
              ) : (
                echeances.map((echeance: any, index: number) => {
                  const cumul = echeances
                    .slice(0, index + 1)
                    .reduce((somme: number, e: any) => somme + Number(e.montant || 0), 0);
                  return (
                    <View key={echeance.id ?? index} style={s.tr} wrap={false}>
                      <Text style={[s.td, s.colNum]}>{echeance.ordre}</Text>
                      <Text style={[s.td, s.colDate]}>{formatDate(echeance.dateEcheance)}</Text>
                      <Text style={[s.td, s.colMontant]}>{formatMontant(echeance.montant)}</Text>
                      <Text style={[s.td, s.colCumul]}>{formatMontant(cumul)}</Text>
                    </View>
                  );
                })
              )}
            </View>
          </View>

          <View>
            <Text style={s.paragraphe}>
              Solde arrêté à la somme de{" "}
              <Text style={{ fontFamily: "Helvetica-Bold" }}>{montantEnLettres(creance.montantInitial)}</Text>.
            </Text>
            <Text style={[s.paragraphe, { marginTop: 5 }]}>
              Le client reconnaît devoir ce solde et s&apos;engage à le régler aux dates indiquées. Tout
              retard pourra entraîner une relance de recouvrement. La présente autorisation ne vaut pas
              libération de la dette.
            </Text>
          </View>

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="SIGNATURE DU CLIENT"
              nom={`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "Nom & signature"}
              signature={or?.signatureChauffeur}
            />
            <BlocSignature
              titre="POUR GARAGES CPS MAROUA"
              nom="Le Directeur"
              signature={or?.ficheCloture?.signatureAdmin}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
