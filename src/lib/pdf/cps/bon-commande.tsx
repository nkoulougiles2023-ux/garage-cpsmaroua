import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { CpsPage, DocumentCps, cpsStyles, couleurs, BlocSignature, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  bloc: { borderWidth: 0.8, borderColor: couleurs.filet, padding: 11 },
  titreBloc: { fontSize: 9.6, fontFamily: "Helvetica-Bold", marginBottom: 7, textTransform: "uppercase", letterSpacing: 0.3 },
  ligne: { flexDirection: "row", marginBottom: 6 },
  label: { width: 154, fontSize: 8.8, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 9.3, fontFamily: "Helvetica-Bold" },
  table: { borderWidth: 0.8, borderColor: couleurs.filet, marginTop: 6 },
  head: { flexDirection: "row", backgroundColor: "#ececea", borderBottomWidth: 0.8, borderBottomColor: couleurs.filet, paddingVertical: 6.5, paddingHorizontal: 5 },
  row: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: "#999999", paddingVertical: 8, paddingHorizontal: 5, minHeight: 26 },
  th: { fontSize: 8.2, fontFamily: "Helvetica-Bold" },
  td: { fontSize: 9 },
  total: { flexDirection: "row", justifyContent: "flex-end", paddingVertical: 4.5 },
  totalLabel: { width: 155, textAlign: "right", paddingRight: 8, fontSize: 9 },
  totalValue: { width: 108, textAlign: "right", fontSize: 9.4, fontFamily: "Helvetica-Bold" },
});

function formater(n: number) {
  const valeur = Math.round(Number(n) || 0);
  const signe = valeur < 0 ? "-" : "";
  return signe + String(Math.abs(valeur)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function BonCommandePdf({ data }: { data: any }) {
  const bon = data;
  const client = bon.client ?? {};
  const or = bon.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const devis = bon.devis ?? {};
  const quantite = Number(bon.quantite ?? 1);
  const coutUnitaire = Number(bon.coutUnitaire ?? 0);
  const montantHT = Number(bon.montantHT ?? quantite * coutUnitaire);
  const montantTVA = Number(bon.montantTVA ?? 0);
  const montantTTC = Number(bon.montantTTC ?? bon.montant ?? montantHT + montantTVA);

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
        <EnteteDocument
          titre="ACCUSÉ DE RÉCEPTION DE BON DE COMMANDE"
          reference={`Réf. ${bon.numero} · Dossier ${or.numeroOR ?? "—"} · Devis ${devis.numero ?? "—"}`}
          date={formatDate(bon.dateReception)}
        />

        <View style={s.bloc}>
          <Text style={s.titreBloc}>Bon de commande client</Text>
          <View style={s.ligne}><Text style={s.label}>N° de commande client</Text><Text style={s.valeur}>{bon.numero}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Date de commande</Text><Text style={s.valeur}>{bon.dateCommande ? formatDate(bon.dateCommande) : "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Reçu par</Text><Text style={s.valeur}>{bon.source === "EMAIL" ? "E-mail" : "Présentiel"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Fournisseur</Text><Text style={s.valeur}>{bon.codeFournisseur || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Magasin</Text><Text style={s.valeur}>{bon.codeMagasin || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Utilisateur / demandeur</Text><Text style={s.valeur}>{bon.utilisateur || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>N° OR client</Text><Text style={s.valeur}>{bon.numeroORClient || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>VIN</Text><Text style={s.valeur}>{bon.vin || vehicle.numeroChassis || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Immatriculation</Text><Text style={s.valeur}>{bon.immatriculation || vehicle.matricule || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Adresse de livraison</Text><Text style={s.valeur}>{bon.adresseLivraison || "—"}</Text></View>
        </View>

        <View style={s.bloc}>
          <Text style={s.titreBloc}>Client CPS</Text>
          <View style={s.ligne}><Text style={s.label}>Client</Text><Text style={s.valeur}>{`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Véhicule</Text><Text style={s.valeur}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"} · {vehicle.matricule ?? "—"}</Text></View>
          <View style={s.ligne}><Text style={s.label}>Objet</Text><Text style={s.valeur}>{bon.objet || devis.objet || "—"}</Text></View>
        </View>

        <View>
        <Text style={s.titreBloc}>Détail de la commande</Text>
        <View style={s.table}>
          <View style={s.head}>
            <Text style={[s.th, { width: "16%" }]}>RÉFÉRENCE</Text>
            <Text style={[s.th, { width: "42%" }]}>DÉSIGNATION</Text>
            <Text style={[s.th, { width: "9%", textAlign: "right" }]}>QTÉ</Text>
            <Text style={[s.th, { width: "10%", textAlign: "center" }]}>UNITÉ</Text>
            <Text style={[s.th, { width: "12%", textAlign: "right" }]}>COÛT UNIT.</Text>
            <Text style={[s.th, { width: "11%", textAlign: "right" }]}>MONTANT HT</Text>
          </View>
          <View style={s.row}>
            <Text style={[s.td, { width: "16%" }]}>{bon.reference || "—"}</Text>
            <Text style={[s.td, { width: "42%" }]}>{bon.designation || devis.objet || "—"}</Text>
            <Text style={[s.td, { width: "9%", textAlign: "right" }]}>{quantite.toLocaleString("fr-FR")}</Text>
            <Text style={[s.td, { width: "10%", textAlign: "center" }]}>{bon.unite || "UNIT"}</Text>
            <Text style={[s.td, { width: "12%", textAlign: "right" }]}>{formater(coutUnitaire)}</Text>
            <Text style={[s.td, { width: "11%", textAlign: "right" }]}>{formater(montantHT)}</Text>
          </View>
        </View>
        </View>

        <View style={{ alignSelf: "flex-end", width: 280 }}>
          <View style={s.total}><Text style={s.totalLabel}>Total HT</Text><Text style={s.totalValue}>{formater(montantHT)} FCFA</Text></View>
          <View style={s.total}><Text style={s.totalLabel}>TVA</Text><Text style={s.totalValue}>{formater(montantTVA)} FCFA</Text></View>
          <View style={[s.total, { borderTopWidth: 1, borderTopColor: "#111111" }]}>
            <Text style={[s.totalLabel, { fontFamily: "Helvetica-Bold", fontSize: 9 }]}>Total TTC</Text>
            <Text style={[s.totalValue, { fontSize: 9.2 }]}>{formater(montantTTC)} FCFA</Text>
          </View>
        </View>

        <Text style={[cpsStyles.texte, { fontSize: 9, lineHeight: 1.5 }]}>
          Nous accusons réception du bon de commande ci-dessus. Les travaux démarreront après validation de la facture
          proforma correspondante et conformément aux conditions du devis.
        </Text>

        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <BlocSignature titre="LE CLIENT" nom={`${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "Nom & signature"} />
            {bon.dateSignature ? (
              <Text style={{ fontSize: 7.5, marginTop: 2 }}>Signé le {formatDate(bon.dateSignature)}</Text>
            ) : null}
          </View>
          <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" />
        </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
