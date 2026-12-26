import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { CpsPage, DocumentCps, cpsStyles, couleurs, BlocSignature, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  bloc: { borderWidth: 0.8, borderColor: couleurs.filet, padding: 10 },
  titreBloc: { fontSize: 9.4, fontFamily: "Helvetica-Bold", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 },
  ligne: { flexDirection: "row", marginBottom: 5 },
  label: { width: 154, fontSize: 8.6, color: couleurs.gris },
  valeur: { flex: 1, fontSize: 9.1, fontFamily: "Helvetica-Bold" },
  table: { borderWidth: 0.8, borderColor: couleurs.filet, marginTop: 5 },
  head: { flexDirection: "row", backgroundColor: "#ececea", borderBottomWidth: 0.8, borderBottomColor: couleurs.filet, paddingVertical: 5.5, paddingHorizontal: 5 },
  row: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: "#999999", paddingVertical: 5.5, paddingHorizontal: 5, minHeight: 22 },
  th: { fontSize: 8, fontFamily: "Helvetica-Bold" },
  td: { fontSize: 8.7 },
  total: { flexDirection: "row", justifyContent: "flex-end", paddingVertical: 3.5 },
  totalLabel: { width: 155, textAlign: "right", paddingRight: 8, fontSize: 9 },
  totalValue: { width: 108, textAlign: "right", fontSize: 9.3, fontFamily: "Helvetica-Bold" },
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

  const lignesToutes: {
    type: string;
    reference?: string | null;
    designation: string;
    quantite: number;
    unite?: string | null;
    prixUnitaire: number;
    montant: number;
  }[] =
    Array.isArray(bon.lignes) && bon.lignes.length > 0
      ? bon.lignes.map((l: any) => ({
          type: String(l.type ?? "PIECE"),
          reference: l.reference ?? null,
          designation: String(l.designation ?? "—"),
          quantite: Number(l.quantite ?? 1),
          unite: l.unite ?? "UNIT",
          prixUnitaire: Number(l.prixUnitaire ?? 0),
          montant: Number(l.montant ?? Number(l.quantite ?? 1) * Number(l.prixUnitaire ?? 0)),
        }))
      : [
          {
            type: "PIECE",
            reference: bon.reference ?? null,
            designation: bon.designation || devis.objet || bon.objet || "—",
            quantite: Number(bon.quantite ?? 1),
            unite: bon.unite ?? "UNIT",
            prixUnitaire: Number(bon.coutUnitaire ?? 0),
            montant: Number(bon.montantHT ?? Number(bon.quantite ?? 1) * Number(bon.coutUnitaire ?? 0)),
          },
        ];

  const lignes = lignesToutes.filter((ligne) => ligne.type !== "MAIN_OEUVRE");
  const mainOeuvreMontant = lignesToutes
    .filter((ligne) => ligne.type === "MAIN_OEUVRE")
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const totalLignes = lignesToutes.reduce((somme, l) => somme + l.montant, 0);
  const aDesLignes = lignesToutes.length > 0;
  const montantHT = aDesLignes ? totalLignes : Number(bon.montantHT ?? totalLignes);
  const montantTVA = Number(bon.montantTVA ?? 0);
  const montantIR = Number(bon.montantIR ?? 0);
  const montantTTC = Number(bon.montantTTC ?? bon.montant ?? montantHT + montantTVA + montantIR);

  const nomClient = `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "Nom & signature";
  const dateValidation = bon.dateSignature ?? bon.dateCommande;

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <EnteteDocument
            titre="BON DE COMMANDE"
            reference={`Réf. ${bon.numero} · Dossier ${or.numeroOR ?? "—"}${devis.numero ? ` · Devis ${devis.numero}` : ""}`}
            date={formatDate(bon.dateReception)}
          />

          <View style={s.bloc}>
            <Text style={s.titreBloc}>Bon de commande client</Text>
            <View style={s.ligne}><Text style={s.label}>N° de bon de commande</Text><Text style={s.valeur}>{bon.numero}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Date de commande</Text><Text style={s.valeur}>{bon.dateCommande ? formatDate(bon.dateCommande) : "—"}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Validation du client</Text><Text style={s.valeur}>{dateValidation ? formatDate(dateValidation) : "Signature manuelle"}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Canal / origine</Text><Text style={s.valeur}>{bon.source === "EMAIL" ? "E-mail" : "Présentiel"}</Text></View>
            {bon.numeroORClient ? <View style={s.ligne}><Text style={s.label}>N° OR client</Text><Text style={s.valeur}>{bon.numeroORClient}</Text></View> : null}
            {bon.codeFournisseur ? <View style={s.ligne}><Text style={s.label}>Fournisseur</Text><Text style={s.valeur}>{bon.codeFournisseur}</Text></View> : null}
            {bon.codeMagasin ? <View style={s.ligne}><Text style={s.label}>Magasin</Text><Text style={s.valeur}>{bon.codeMagasin}</Text></View> : null}
            {bon.utilisateur ? <View style={s.ligne}><Text style={s.label}>Utilisateur / demandeur</Text><Text style={s.valeur}>{bon.utilisateur}</Text></View> : null}
            <View style={s.ligne}><Text style={s.label}>VIN</Text><Text style={s.valeur}>{bon.vin || vehicle.numeroChassis || "—"}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Immatriculation</Text><Text style={s.valeur}>{bon.immatriculation || vehicle.matricule || "—"}</Text></View>
            {bon.adresseLivraison ? <View style={s.ligne}><Text style={s.label}>Adresse de livraison</Text><Text style={s.valeur}>{bon.adresseLivraison}</Text></View> : null}
          </View>

          <View style={s.bloc}>
            <Text style={s.titreBloc}>Client CPS</Text>
            <View style={s.ligne}><Text style={s.label}>Client</Text><Text style={s.valeur}>{nomClient}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Véhicule</Text><Text style={s.valeur}>{[vehicle.marque, vehicle.modele].filter(Boolean).join(" ") || "—"} · {vehicle.matricule ?? "—"}</Text></View>
            <View style={s.ligne}><Text style={s.label}>Objet</Text><Text style={s.valeur}>{bon.objet || devis.objet || "—"}</Text></View>
          </View>

          <View>
            <Text style={s.titreBloc}>Travaux et pièces validés par le client</Text>
            <View style={s.table}>
              <View style={s.head}>
                <Text style={[s.th, { width: "14%" }]}>RÉFÉRENCE</Text>
                <Text style={[s.th, { width: "44%" }]}>DÉSIGNATION</Text>
                <Text style={[s.th, { width: "8%", textAlign: "right" }]}>QTÉ</Text>
                <Text style={[s.th, { width: "8%", textAlign: "center" }]}>UNITÉ</Text>
                <Text style={[s.th, { width: "13%", textAlign: "right" }]}>P.U.</Text>
                <Text style={[s.th, { width: "13%", textAlign: "right" }]}>MONTANT</Text>
              </View>
              {lignes.map((ligne, index) => (
                <View key={index} style={s.row}>
                  <Text style={[s.td, { width: "14%" }]}>{ligne.reference || "—"}</Text>
                  <Text style={[s.td, { width: "44%" }]}>{ligne.designation}</Text>
                  <Text style={[s.td, { width: "8%", textAlign: "right" }]}>{ligne.quantite.toLocaleString("fr-FR")}</Text>
                  <Text style={[s.td, { width: "8%", textAlign: "center" }]}>{ligne.unite || "UNIT"}</Text>
                  <Text style={[s.td, { width: "13%", textAlign: "right" }]}>{formater(ligne.prixUnitaire)}</Text>
                  <Text style={[s.td, { width: "13%", textAlign: "right" }]}>{formater(ligne.montant)}</Text>
                </View>
              ))}
              {mainOeuvreMontant > 0 ? (
                <View style={[s.row, { backgroundColor: "#f4f2ec" }]}>
                  <Text style={[s.td, { width: "14%" }]}>—</Text>
                  <Text style={[s.td, { width: "44%", fontFamily: "Helvetica-Bold" }]}>Main-d&apos;œuvre</Text>
                  <Text style={[s.td, { width: "8%", textAlign: "right" }]}>—</Text>
                  <Text style={[s.td, { width: "8%", textAlign: "center" }]}>—</Text>
                  <Text style={[s.td, { width: "13%", textAlign: "right" }]}>—</Text>
                  <Text style={[s.td, { width: "13%", textAlign: "right" }]}>{formater(mainOeuvreMontant)}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={{ alignSelf: "flex-end", width: 280 }}>
            <View style={s.total}><Text style={s.totalLabel}>Total HT</Text><Text style={s.totalValue}>{formater(montantHT)} FCFA</Text></View>
            {montantTVA > 0 ? (
              <View style={s.total}><Text style={s.totalLabel}>TVA (19,25 %)</Text><Text style={s.totalValue}>{formater(montantTVA)} FCFA</Text></View>
            ) : null}
            {montantIR > 0 ? (
              <View style={s.total}><Text style={s.totalLabel}>IR (5,5 %)</Text><Text style={s.totalValue}>{formater(montantIR)} FCFA</Text></View>
            ) : null}
            <View style={[s.total, { borderTopWidth: 1, borderTopColor: "#111111" }]}>
              <Text style={[s.totalLabel, { fontFamily: "Helvetica-Bold", fontSize: 9 }]}>Total TTC</Text>
              <Text style={[s.totalValue, { fontSize: 9.2 }]}>{formater(montantTTC)} FCFA</Text>
            </View>
          </View>

          <Text style={[cpsStyles.texte, { fontSize: 8.8, lineHeight: 1.45 }]}>
            Le présent bon de commande vaut validation du devis par le client : il précise les travaux et les pièces
            autorisés et donne le feu vert au démarrage de la réparation. Toute modification du périmètre fera l&apos;objet
            d&apos;un avenant ou d&apos;un nouveau bon de commande.
            {bon.notes ? ` ${bon.notes}` : ""}
          </Text>

          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <View>
              <BlocSignature titre="LE CLIENT" nom={nomClient} />
              {dateValidation ? (
                <Text style={{ fontSize: 7.5, marginTop: 2 }}>Validé le {formatDate(dateValidation)}</Text>
              ) : null}
            </View>
            <BlocSignature titre="POUR GARAGES CPS MAROUA" nom="Le Directeur" />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
