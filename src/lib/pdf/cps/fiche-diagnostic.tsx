import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { BlocSignature, Case, Champ, CpsPage, DocumentCps, cpsStyles, couleurs } from "./kit";
import { formatDate } from "../shared-styles";

const TYPES = ["Maintenance", "Réparation", "Accident", "Pneu", "Autres"];

export function FicheDiagnosticPdf({ data }: { data: any }) {
  const expertise = data;
  const or = expertise.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const taches: { description: string; heures?: number | null }[] = Array.isArray(expertise.taches) ? expertise.taches : [];
  const nomClient = expertise.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—";

  return (
    <DocumentCps>
      <CpsPage>
        <View style={cpsStyles.ligneMeta}>
          <Text style={{ fontSize: 8 }}>Réf. {expertise.numero} · Dossier {or.numeroOR ?? "—"}</Text>
          <Text style={{ fontSize: 8 }}>Maroua le {formatDate(expertise.dateExpertise)}</Text>
        </View>
        <Text style={cpsStyles.titre}>FICHE DE DIAGNOSTIC — FICHE DE TRAVAIL CPS</Text>
        <Text style={{ fontSize: 7.5, textAlign: "center", color: couleurs.gris, marginBottom: 8 }}>
          Document atelier distinct du rapport d&apos;expertise technique
        </Text>

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Champ label="Lieu" valeur="MAROUA" />
            <Champ label="Client" valeur={nomClient} />
            <Champ label="Marque / Modèle" valeur={`${expertise.vehiculeMarque || vehicle.marque || "—"} ${expertise.vehiculeModele || vehicle.modele || ""}`} />
          </View>
          <View style={{ flex: 1 }}>
            <Champ label="Date de réception" valeur={formatDate(expertise.dateExpertise)} />
            <Champ label="Immatriculation" valeur={expertise.immatriculation || vehicle.matricule} />
            <Champ label="Châssis / N° moteur" valeur={expertise.numeroChassis || vehicle.numeroChassis || expertise.numeroMoteur} />
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 6 }}>
          <Text style={{ fontSize: 8, fontFamily: "Helvetica-Bold", width: 96 }}>Intervention :</Text>
          {TYPES.map((t) => (
            <View key={t} style={{ flexDirection: "row", alignItems: "center", marginRight: 13 }}>
              <Case coche={(expertise.typeIntervention || "Maintenance") === t} />
              <Text style={{ fontSize: 8 }}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={{ marginBottom: 7 }}>
          <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>DEMANDE DE SERVICE / MISSION</Text>
          <Text style={cpsStyles.texte}>{expertise.mission || "—"}</Text>
        </View>

        <View style={[cpsStyles.table]}>
          <View style={cpsStyles.thead}>
            <Text style={[cpsStyles.th, { width: 28 }]}>N°</Text>
            <Text style={[cpsStyles.th, { flex: 1 }]}>DESCRIPTION DES TÂCHES</Text>
            <Text style={[cpsStyles.th, { width: 65, textAlign: "right" }]}>HEURES</Text>
          </View>
          {taches.length === 0 ? (
            <View style={cpsStyles.tr}><Text style={[cpsStyles.td, { color: couleurs.gris }]}>Aucune tâche renseignée.</Text></View>
          ) : (
            taches.map((t, i) => (
              <View key={i} style={cpsStyles.tr} wrap={false}>
                <Text style={[cpsStyles.td, { width: 28 }]}>{i + 1}</Text>
                <Text style={[cpsStyles.td, { flex: 1 }]}>{t.description}</Text>
                <Text style={[cpsStyles.td, { width: 65, textAlign: "right" }]}>{t.heures != null ? `${t.heures} h` : "—"}</Text>
              </View>
            ))
          )}
        </View>

        <View style={{ flexDirection: "row", gap: 8, marginBottom: 7 }}>
          <View style={{ flex: 1 }}>
            <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>ACCESSOIRES DU VÉHICULE À L&apos;ENTRÉE</Text>
            <Text style={[cpsStyles.texte, { minHeight: 28 }]}>{expertise.accessoiresEntree || expertise.accessoiresVehicule || "—"}</Text>
            <Text style={{ fontSize: 8, marginTop: 5 }}>Outils : {expertise.outils || "—"}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
              {[
                ["Radio VHF", expertise.radioVhf],
                ["Cric", expertise.cric],
                ["Auto-radio", expertise.autoRadio],
                ["Clé moteur", expertise.cleMoteur],
              ].map(([label, value]) => (
                <View key={String(label)} style={{ flexDirection: "row", alignItems: "center", marginRight: 10 }}>
                  <Case coche={Boolean(value)} /><Text style={{ fontSize: 7.8 }}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[cpsStyles.texteGras, { marginBottom: 2 }]}>ACCESSOIRES À LA SORTIE</Text>
            <Text style={[cpsStyles.texte, { minHeight: 28 }]}>{expertise.accessoiresSortie || "—"}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
          <View style={{ flex: 1 }}><Champ label="Prochain rendez-vous / contrôle" valeur={expertise.prochainControle ? formatDate(expertise.prochainControle) : "—"} /></View>
          <View style={{ flex: 1 }}><Champ label="Réception finale — partenaire / chauffeur" valeur={expertise.receptionFinaleNom || "—"} /></View>
          <View style={{ flex: 1 }}><Champ label="Date" valeur={expertise.receptionFinaleDate ? formatDate(expertise.receptionFinaleDate) : "—"} /></View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }} wrap={false}>
          <BlocSignature titre="RÉCEPTION FINALE — PARTENAIRE / CHAUFFEUR" nom={expertise.receptionFinaleNom || "Nom & signature"} signature={expertise.signatureReceptionFinale} />
          <BlocSignature titre="CHEF DE GARAGE CPS" nom="Le Chef de garage" signature={expertise.signatureChefGarage} />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
