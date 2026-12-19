import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { BlocSignature, CpsPage, DocumentCps, cpsStyles, couleurs } from "./kit";
import { formatDate } from "../shared-styles";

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
    ["Date 1re mise en circulation", expertise.datePremiereMiseCirculation ? formatDate(expertise.datePremiereMiseCirculation) : null],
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

  const conclusion =
    expertise.conclusion ||
    "L’ensemble des éléments fournis et les constatations réalisées permettent d’affirmer que, nonobstant le remplacement des pièces usées mises en exergue, le véhicule est sain et dans un bel état de conservation.";

  return (
    <DocumentCps>
      <CpsPage>
        <View style={cpsStyles.ligneMeta}>
          <Text style={{ fontSize: 8 }}>N° {expertise.numero} · Dossier {or.numeroOR ?? "—"}</Text>
          <Text style={{ fontSize: 8 }}>Maroua le {formatDate(expertise.dateExpertise)}</Text>
        </View>

        <Text style={cpsStyles.titre}>RAPPORT D&apos;EXPERTISE TECHNIQUE DU VÉHICULE</Text>

        <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>
          CLIENT : {expertise.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—"}
        </Text>

        <Text style={[cpsStyles.texte, { marginTop: 8, marginBottom: 8 }]}>
          Monsieur,{"\n"}
          Nous avons l&apos;honneur de vous rendre compte de nos opérations d&apos;expertise menées dans le
          cadre de la mission que vous nous avez confiée et qui concerne le véhicule dont les
          caractéristiques suivent.
        </Text>

        <View style={cpsStyles.encadre}>
          <Text style={[cpsStyles.blocTitre, { textDecoration: "underline" }]}>Identité du véhicule</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {identite.map(([label, valeur]) => (
              <View key={label as string} style={{ flexDirection: "row", width: "50%", marginBottom: 2.5, paddingRight: 8 }}>
                <Text style={{ width: 122, fontSize: 7.6, fontFamily: "Helvetica-Bold", color: couleurs.gris }}>{label}</Text>
                <Text style={{ flex: 1, fontSize: 8.3 }}>: {valeur || "—"}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ marginBottom: 8, paddingTop: 5, borderTopWidth: 0.8, borderTopColor: couleurs.filet }}>
          <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>MISSION</Text>
          <Text style={cpsStyles.texte}>{expertise.mission || "Expertise du véhicule."}</Text>
        </View>

        {expertise.analyse ? (
          <View style={{ marginBottom: 8 }}>
            <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>Analyse et commentaires</Text>
            <Text style={cpsStyles.texte}>{expertise.analyse}</Text>
          </View>
        ) : null}

        <Text style={[cpsStyles.blocTitre, { borderBottomWidth: 0.8, borderBottomColor: couleurs.filet, paddingBottom: 3, marginBottom: 6, marginTop: 3 }]}>
          Examen technique du véhicule
        </Text>

        {sections.map(([titre, texte, fallback], index) => {
          const contenu = texte || (index === 0 ? fallback : null);
          return (
            <View key={titre} style={{ marginBottom: 5 }} wrap={false}>
              <Text style={{ fontSize: 8.2, fontFamily: "Helvetica-Bold", marginBottom: 1.5 }}>{titre}</Text>
              <View style={{ borderLeftWidth: 2, borderLeftColor: "#2f5d50", paddingLeft: 7, paddingVertical: 1 }}>
                <Text style={{ fontSize: 8.3, lineHeight: 1.4 }}>{contenu?.trim() || "Aucun constat particulier relevé."}</Text>
              </View>
            </View>
          );
        })}

        <View style={{ marginTop: 6, marginBottom: 8 }}>
          <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>Recommandations</Text>
          <Text style={cpsStyles.texte}>
            {expertise.recommandations || "Remplacer et réparer les pièces défectueuses pour le bon fonctionnement du véhicule."}
          </Text>
        </View>

        {expertise.piecesAProposer ? (
          <View style={{ marginBottom: 7 }}>
            <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>PIÈCES À REMPLACER / TRAVAUX À PRÉVOIR</Text>
            <Text style={cpsStyles.texte}>
              {Array.isArray(expertise.piecesAProposer)
                ? expertise.piecesAProposer
                    .map((piece: any) => (typeof piece === "string" ? piece : `${piece.designation} × ${piece.quantite ?? 1}`))
                    .join(" · ")
                : String(expertise.piecesAProposer)}
            </Text>
          </View>
        ) : null}

        <View style={cpsStyles.encadre}>
          <Text style={[cpsStyles.blocTitre, { textDecoration: "underline" }]}>Conclusions</Text>
          <Text style={cpsStyles.texte}>{conclusion}</Text>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }} wrap={false}>
          <BlocSignature titre="LE MÉCANICIEN" nom={expertise.mecanicienNom} signature={expertise.signatureMecanicien} />
          <BlocSignature titre="LE CHEF DE GARAGE" nom="Le Chef de garage" signature={expertise.signatureChefGarage} />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
