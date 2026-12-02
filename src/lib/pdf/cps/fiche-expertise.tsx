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
    ["Immatriculation", expertise.immatriculation || vehicle.matricule],
    ["N° châssis", expertise.numeroChassis || vehicle.numeroChassis],
    [
      "Date 1re mise en circulation",
      expertise.datePremiereMiseCirculation ? formatDate(expertise.datePremiereMiseCirculation) : null,
    ],
    ["Kilométrage compteur", expertise.kilometrage ? `${Number(expertise.kilometrage).toLocaleString("fr-FR")} km` : null],
    ["Carburant", expertise.carburant],
  ];

  return (
    <DocumentCps>
      <CpsPage>
        <Text style={{ textAlign: "right", fontSize: 8.5, marginBottom: 8 }}>
          Maroua le {formatDate(expertise.dateExpertise)}
        </Text>
        <Text style={cpsStyles.titre}>RAPPORT D&apos;EXPERTISE TECHNIQUE DU VÉHICULE</Text>
        <Text style={{ fontSize: 7, color: couleurs.gris, textAlign: "center", marginBottom: 10 }}>
          N° {expertise.numero} · Dossier {or.numeroOR ?? "—"}
        </Text>

        <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>
          CLIENT : {expertise.clientNom || client.nom || "—"}
        </Text>
        {client.prenom ? <Text style={cpsStyles.texte}>Monsieur {client.prenom}</Text> : null}

        <Text style={[cpsStyles.texte, { marginTop: 10, marginBottom: 8 }]}>
          Nous avons l&apos;honneur de vous rendre compte de nos opérations d&apos;expertise menées dans le
          cadre de la mission que vous nous avez confiée et qui concerne le véhicule dont les
          caractéristiques suivent.
        </Text>

        <View style={cpsStyles.encadre}>
          <Text style={[cpsStyles.blocTitre, { textDecoration: "underline" }]}>Identité du véhicule</Text>
          <View style={{ marginTop: 2 }}>
            {identite.map(([label, valeur]) => (
              <View key={label as string} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                <Text style={{ width: 165, fontSize: 8.3, fontFamily: "Helvetica-Bold" }}>{label}</Text>
                <Text style={{ flex: 1, fontSize: 8.6 }}>: {valeur || "—"}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ marginBottom: 7 }}>
          <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>MISSION</Text>
          <Text style={cpsStyles.texte}>{expertise.mission || "Expertise du véhicule."}</Text>
        </View>

        {expertise.problemesConstates ? (
          <View style={{ marginBottom: 7 }}>
            <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>PROBLÈMES CONSTATÉS</Text>
            <Text style={cpsStyles.texte}>{expertise.problemesConstates}</Text>
          </View>
        ) : null}

        <View style={{ marginBottom: 7 }}>
          <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>Analyse et commentaires</Text>
          <Text style={cpsStyles.texte}>{expertise.analyse || "—"}</Text>
        </View>

        <View style={{ marginBottom: 7 }}>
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

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
          <BlocSignature titre="MÉCANICIEN" nom={expertise.mecanicienNom} signature={expertise.signatureMecanicien} />
          <BlocSignature titre="CHEF DE GARAGE" nom="Le Chef de garage" signature={expertise.signatureChefGarage} />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
