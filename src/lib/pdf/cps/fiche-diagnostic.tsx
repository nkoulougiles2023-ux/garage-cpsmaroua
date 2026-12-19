import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { BlocSignature, Case, Champ, CpsPage, DocumentCps, couleurs, EnteteDocument } from "./kit";
import { formatDate } from "../shared-styles";

const VERT_CPS = "#2f4a3a";
const TYPES = ["Maintenance", "Réparation", "Accident", "Pneu", "Autres"];

const s = StyleSheet.create({
  corps: { flexGrow: 1, justifyContent: "space-between" },
  note: { fontSize: 7.8, textAlign: "center", color: couleurs.gris, marginTop: -5, marginBottom: 10 },
  sectionTitre: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.35,
    color: VERT_CPS,
    borderBottomWidth: 0.8,
    borderBottomColor: VERT_CPS,
    paddingBottom: 3,
    marginBottom: 6,
  },
  carte: {
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingHorizontal: 9,
    paddingTop: 7,
    paddingBottom: 4,
  },
  deuxCols: { flexDirection: "row", columnGap: 16 },
  col: { flex: 1 },
  intervention: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 8 },
  interventionLabel: { fontSize: 8.4, fontFamily: "Helvetica-Bold", width: 96 },
  typeCase: { flexDirection: "row", alignItems: "center", marginRight: 13, marginBottom: 2 },
  typeTexte: { fontSize: 8.5 },
  missionTexte: { fontSize: 9, lineHeight: 1.5 },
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
  trCompact: { paddingVertical: 3.5, minHeight: 16 },
  th: { fontSize: 7.8, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.25 },
  td: { fontSize: 8.7, lineHeight: 1.3 },
  accessoires: { flexDirection: "row", columnGap: 20 },
  accessoireCol: { flex: 1 },
  sousTitre: { fontSize: 8.6, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  accessoireTexte: { fontSize: 8.8, lineHeight: 1.45, minHeight: 30 },
  outils: { fontSize: 8.6, marginTop: 5 },
  outilsCases: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  outilCase: { flexDirection: "row", alignItems: "center", marginRight: 11, marginBottom: 2 },
  outilTexte: { fontSize: 8.3 },
  reception: { flexDirection: "row", columnGap: 14 },
  receptionCol: { flex: 1 },
  signatures: { flexDirection: "row", justifyContent: "space-between" },
});

export function FicheDiagnosticPdf({ data }: { data: any }) {
  const expertise = data;
  const or = expertise.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const taches: { description: string; heures?: number | null }[] = Array.isArray(expertise.taches) ? expertise.taches : [];
  const compact = taches.length > 8;
  const nomClient = expertise.clientNom || `${client.prenom ?? ""} ${client.nom ?? ""}`.trim() || "—";
  const marqueModele = `${expertise.vehiculeMarque || vehicle.marque || "—"} ${expertise.vehiculeModele || vehicle.modele || ""}`.trim();

  return (
    <DocumentCps>
      <CpsPage>
        <View style={s.corps}>
          <View>
            <EnteteDocument
              titre="FICHE DE DIAGNOSTIC — FICHE DE TRAVAIL CPS"
              reference={`Réf. ${expertise.numero} · Dossier ${or.numeroOR ?? "—"}`}
              date={formatDate(expertise.dateExpertise)}
            />
            <Text style={s.note}>Document atelier distinct du rapport d&apos;expertise technique</Text>

            <View style={s.carte}>
              <View style={s.deuxCols}>
                <View style={s.col}>
                  <Champ label="Lieu" valeur="MAROUA" />
                  <Champ label="Client" valeur={nomClient} />
                  <Champ label="Marque / Modèle" valeur={marqueModele} />
                </View>
                <View style={s.col}>
                  <Champ label="Date de réception" valeur={formatDate(expertise.dateExpertise)} />
                  <Champ label="Immatriculation" valeur={expertise.immatriculation || vehicle.matricule} />
                  <Champ label="Châssis / N° moteur" valeur={expertise.numeroChassis || vehicle.numeroChassis || expertise.numeroMoteur} />
                </View>
              </View>
              <View style={s.intervention}>
                <Text style={s.interventionLabel}>Intervention :</Text>
                {TYPES.map((t) => (
                  <View key={t} style={s.typeCase}>
                    <Case coche={(expertise.typeIntervention || "Maintenance") === t} />
                    <Text style={s.typeTexte}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Demande de service / mission</Text>
            <Text style={s.missionTexte}>{expertise.mission || "—"}</Text>
          </View>

          <View>
            <Text style={s.sectionTitre}>Tâches à réaliser</Text>
            <View style={s.table}>
              <View style={s.thead}>
                <Text style={[s.th, { width: 26 }]}>N°</Text>
                <Text style={[s.th, { flex: 1 }]}>Description des tâches</Text>
                <Text style={[s.th, { width: 65, textAlign: "right" }]}>Heures</Text>
              </View>
              {taches.length === 0 ? (
                <View style={s.tr}><Text style={[s.td, { color: couleurs.gris }]}>Aucune tâche renseignée.</Text></View>
              ) : (
                taches.map((t, i) => (
                  <View key={i} style={compact ? [s.tr, s.trCompact] : s.tr} wrap={false}>
                    <Text style={[s.td, { width: 26 }]}>{i + 1}</Text>
                    <Text style={[s.td, { flex: 1 }]}>{t.description}</Text>
                    <Text style={[s.td, { width: 65, textAlign: "right" }]}>{t.heures != null ? `${t.heures} h` : "—"}</Text>
                  </View>
                ))
              )}
            </View>
          </View>

          <View style={s.carte}>
            <View style={s.accessoires}>
              <View style={s.accessoireCol}>
                <Text style={s.sousTitre}>Accessoires du véhicule à l&apos;entrée</Text>
                <Text style={s.accessoireTexte}>
                  {expertise.accessoiresEntree || expertise.accessoiresVehicule || "—"}
                </Text>
                <Text style={s.outils}>Outils : {expertise.outils || "—"}</Text>
                <View style={s.outilsCases}>
                  {[
                    ["Radio VHF", expertise.radioVhf],
                    ["Cric", expertise.cric],
                    ["Auto-radio", expertise.autoRadio],
                    ["Clé moteur", expertise.cleMoteur],
                  ].map(([label, value]) => (
                    <View key={String(label)} style={s.outilCase}>
                      <Case coche={Boolean(value)} />
                      <Text style={s.outilTexte}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={s.accessoireCol}>
                <Text style={s.sousTitre}>Accessoires à la sortie</Text>
                <Text style={s.accessoireTexte}>{expertise.accessoiresSortie || "—"}</Text>
              </View>
            </View>
          </View>

          <View>
            <Text style={s.sectionTitre}>Réception finale</Text>
            <View style={s.reception}>
              <View style={s.receptionCol}>
                <Champ label="Prochain contrôle" valeur={expertise.prochainControle ? formatDate(expertise.prochainControle) : "—"} />
              </View>
              <View style={s.receptionCol}>
                <Champ label="Partenaire / chauffeur" valeur={expertise.receptionFinaleNom || "—"} />
              </View>
              <View style={s.receptionCol}>
                <Champ label="Date" valeur={expertise.receptionFinaleDate ? formatDate(expertise.receptionFinaleDate) : "—"} />
              </View>
            </View>
          </View>

          <View style={s.signatures} wrap={false}>
            <BlocSignature
              titre="RÉCEPTION FINALE — PARTENAIRE"
              nom={expertise.receptionFinaleNom || "Nom & signature"}
              signature={expertise.signatureReceptionFinale}
              compact={compact}
            />
            <BlocSignature
              titre="CHEF DE GARAGE CPS"
              nom="Le Chef de garage"
              signature={expertise.signatureChefGarage}
              compact={compact}
            />
          </View>
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
