import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";

const VERT_CPS = "#2f4a3a";

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  intro: { fontSize: 8.8, lineHeight: 1.5, marginTop: 2, marginBottom: 8 },
  clientLigne: { fontSize: 9, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  identite: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 9,
    paddingTop: 7,
    paddingBottom: 5,
  },
  identiteTitre: {
    fontSize: 8.6,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 5,
    color: VERT_CPS,
  },
  identiteGrille: { flexDirection: "row", flexWrap: "wrap" },
  identiteItem: { flexDirection: "row", width: "50%", marginBottom: 3, paddingRight: 8 },
  identiteLabel: { width: 122, fontSize: 7.7, fontFamily: "Helvetica-Bold", color: couleurs.gris },
  identiteValeur: { flex: 1, fontSize: 8.4 },
  duo: { flexDirection: "row", columnGap: 16 },
  duoCol: { flex: 1 },
  duoTitre: { fontSize: 8.7, fontFamily: "Helvetica-Bold", color: VERT_CPS, marginBottom: 2 },
  duoTexte: { fontSize: 8.7, lineHeight: 1.45 },
  examen: {
    borderTopWidth: 0.8,
    borderTopColor: couleurs.filet,
    paddingTop: 7,
  },
  examenTitre: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.35,
    color: VERT_CPS,
    marginBottom: 6,
  },
  rangee: { flexDirection: "row", columnGap: 16, marginBottom: 7 },
  rangeeCompacte: { marginBottom: 4 },
  section: { flex: 1 },
  sectionTitre: { fontSize: 8.6, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  sectionTexteWrap: {
    borderLeftWidth: 2,
    borderLeftColor: "#2f5d50",
    paddingLeft: 7,
    paddingVertical: 1,
  },
  sectionTexte: { fontSize: 8.5, lineHeight: 1.42 },
  sectionTexteCompact: { fontSize: 7.9, lineHeight: 1.3 },
  pieces: { marginBottom: 7 },
  conclusion: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    backgroundColor: "#fafaf8",
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  conclusionTitre: {
    fontSize: 8.7,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: VERT_CPS,
    marginBottom: 3,
  },
  conclusionTexte: { fontSize: 8.8, lineHeight: 1.5 },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
});

export function FicheExpertisePdf({ data }: { data: any }) {
  const expertise = data;
  const or = expertise.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};

  const identite = [
    ["Marque", expertise.vehiculeMarque || vehicle.marque],
    ["Modèle", expertise.vehiculeModele || vehicle.modele],
    ["Type de véhicule", expertise.typeVehicule],
    ["Puissance fiscale", expertise.puissanceFiscale],
    ["Immatriculation", expertise.immatriculation || vehicle.matricule],
    ["N° de série / châssis", expertise.numeroChassis || vehicle.numeroChassis],
    ["N° moteur", expertise.numeroMoteur],
    ["1re mise en circulation", expertise.datePremiereMiseCirculation ? formatDate(expertise.datePremiereMiseCirculation) : null],
    ["Kilométrage compteur", expertise.kilometrage ? `${Number(expertise.kilometrage).toLocaleString("fr-FR")} km` : null],
    ["Carburant", expertise.carburant],
    ["Couleur", expertise.couleur],
  ];

  const sections: [string, string | null | undefined, string?][] = [
    ["Carrosserie du véhicule", expertise.etatCarrosserie, expertise.problemesConstates],
    ["Équipements et état intérieur", expertise.equipementsInterieur],
    ["Feux et signalisation", expertise.eclairage],
    ["Pneumatiques", expertise.pneumatiques],
    ["Système de freinage", expertise.freinage],
    ["Suspension", expertise.suspension],
    ["Transmission", expertise.transmission],
    ["Compartiment moteur", expertise.compartimentMoteur],
    ["Test de conduite / essai routier", expertise.essaiRoutier],
  ];

  // Regroupement en deux colonnes : le rapport reste dense en informations
  // sans jamais dépasser une page A4, même avec des constats fournis.
  const rangees: number[][] = [[0, 1], [2, 3], [4, 5], [6, 7], [8]];

  const conclusion =
    expertise.conclusion ||
    "L’ensemble des éléments fournis et les constatations réalisées permettent d’affirmer que, nonobstant le remplacement des pièces usées mises en exergue, le véhicule est sain et dans un bel état de conservation.";

  const recommandations =
    expertise.recommandations ||
    "Remplacer et réparer les pièces défectueuses pour le bon fonctionnement du véhicule.";

  const volume =
    sections.reduce((total, [, texte, fallback]) => total + String(texte || fallback || "").length, 0) +
    String(expertise.mission || "").length +
    String(expertise.analyse || "").length +
    String(conclusion).length +
    String(expertise.piecesAProposer || "").length;
  const compact = volume > 1850;
  const stylesTexte = compact ? s.sectionTexteCompact : s.sectionTexte;

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <View>
            <EnteteDocument
              titre="RAPPORT D'EXPERTISE TECHNIQUE DU VÉHICULE"
              reference={`N° ${expertise.numero} · Dossier ${or.numeroOR ?? "—"}`}
              date={formatDate(expertise.dateExpertise)}
            />
            <Text style={s.clientLigne}>
              CLIENT : {expertise.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—"}
            </Text>
            <Text style={s.intro}>
              Monsieur,{"\n"}
              Nous avons l&apos;honneur de vous rendre compte de nos opérations d&apos;expertise menées dans le
              cadre de la mission que vous nous avez confiée et qui concerne le véhicule dont les
              caractéristiques suivent.
            </Text>

            <View style={s.identite}>
              <Text style={s.identiteTitre}>Identité du véhicule</Text>
              <View style={s.identiteGrille}>
                {identite.map(([label, valeur]) => (
                  <View key={label as string} style={s.identiteItem}>
                    <Text style={s.identiteLabel}>{label}</Text>
                    <Text style={s.identiteValeur}>: {valeur || "—"}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={s.duo}>
            <View style={s.duoCol}>
              <Text style={s.duoTitre}>MISSION</Text>
              <Text style={s.duoTexte}>{expertise.mission || "Expertise du véhicule."}</Text>
            </View>
            {expertise.analyse ? (
              <View style={s.duoCol}>
                <Text style={s.duoTitre}>Analyse et commentaires</Text>
                <Text style={s.duoTexte}>{expertise.analyse}</Text>
              </View>
            ) : null}
          </View>

          <View style={s.examen}>
            <Text style={s.examenTitre}>Examen technique du véhicule</Text>
            {rangees.map((indices, rowIndex) => {
              const estDerniere = rowIndex === rangees.length - 1;
              return (
                <View key={indices.join("-")} style={compact ? [s.rangee, s.rangeeCompacte] : s.rangee}>
                  {indices.map((index) => {
                    const [titre, texte, fallback] = sections[index];
                    const contenu =
                      texte || (index === 0 ? fallback : null) || "Aucun constat particulier relevé.";
                    return (
                      <View key={titre} style={s.section} wrap={false}>
                        <Text style={s.sectionTitre}>{titre}</Text>
                        <View style={s.sectionTexteWrap}>
                          <Text style={stylesTexte}>{contenu}</Text>
                        </View>
                      </View>
                    );
                  })}
                  {estDerniere ? (
                    <View style={s.section}>
                      <Text style={s.sectionTitre}>Recommandations</Text>
                      <View style={s.sectionTexteWrap}>
                        <Text style={stylesTexte}>{recommandations}</Text>
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
            {expertise.piecesAProposer ? (
              <View style={s.pieces}>
                <Text style={s.sectionTitre}>Pièces à remplacer / travaux à prévoir</Text>
                <Text style={[stylesTexte, { marginTop: 1 }]}>
                  {Array.isArray(expertise.piecesAProposer)
                    ? expertise.piecesAProposer
                        .map((piece: any) =>
                          typeof piece === "string"
                            ? piece
                            : `${piece.designation} × ${piece.quantite ?? 1}`
                        )
                        .join(" · ")
                    : String(expertise.piecesAProposer)}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={s.conclusion}>
            <Text style={s.conclusionTitre}>Conclusions</Text>
            <Text style={s.conclusionTexte}>{conclusion}</Text>
          </View>

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="LE MÉCANICIEN"
              nom={expertise.mecanicienNom}
              signature={expertise.signatureMecanicien}
            />
            <BlocSignature
              titre="LE CHEF DE GARAGE"
              nom="Le Chef de garage"
              signature={expertise.signatureChefGarage}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
