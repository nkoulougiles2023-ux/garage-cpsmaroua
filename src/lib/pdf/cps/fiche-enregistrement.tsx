import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  Case,
  Champ,
  CpsPage,
  DocumentCps,
  BlocSignature,
  cpsStyles,
  couleurs,
} from "./kit";
import { formatDate } from "../shared-styles";

const PNEUS = ["AVG", "AVD", "ARG", "ARD"];
const JANTES = ["AVG", "AVD", "ARG", "ARD"];
const DOCUMENTS = [
  ["carteGrise", "Carte grise"],
  ["assurance", "Assurance"],
  ["carnetEntretien", "Carnet d'entretien"],
  ["livreBord", "Livre de bord"],
  ["kitSecours", "Kit de secours"],
  ["doubleCles", "Double des clés"],
  ["roueSecours", "Roue de secours"],
];
const INTERIEUR = [
  ["siegeAvg", "Siège AVG"],
  ["siegeAvd", "Siège AVD"],
  ["siegeArg", "Siège ARG"],
  ["siegeArd", "Siège ARD"],
  ["banquette", "Banquette"],
  ["moquette", "Moquette"],
  ["cielToit", "Ciel de toit"],
];
const ELEMENTS = [
  "PC AV", "PC AR", "Capot", "Aile AVG", "Porte AVG", "Porte ARG", "Aile ARG",
  "Aile ARD", "Aile AVD", "Bas de caisse", "Rétroviseur G", "Rétroviseur D", "Lunette ARR",
  "Coffre", "Porte AVD", "Porte ARD", "Calandre", "Toit ouvrant", "Balais essuie-glace",
  "Toit panoramique", "Phare AV", "Antibrouillards", "Optique AR", "Vitre AV", "Vitre AR",
];
const CARBURANTS = ["Réserve", "1/4", "1/2", "3/4", "Plein"];
const ETATS_PNEU = ["Mauvais", "Moyen", "Neuf"];
const ETATS_JANTE = ["OK", "Abîmée"];
const ETATS_INTERIEUR = ["Propre", "Réparer", "Nettoyer"];

const s = StyleSheet.create({
  metaTable: {
    flexDirection: "row",
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    marginBottom: 6,
  },
  metaCell: {
    flex: 1,
    borderRightWidth: 0.5,
    borderRightColor: "#999999",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  metaLabel: { fontSize: 6.8, color: couleurs.gris, textTransform: "uppercase" },
  metaValue: { fontSize: 8.6, fontFamily: "Helvetica-Bold", marginTop: 1 },
  tableTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    backgroundColor: "#ececea",
    borderWidth: 0.8,
    borderColor: couleurs.filet,
    paddingVertical: 3,
    paddingHorizontal: 4,
    textTransform: "uppercase",
  },
  th: { fontSize: 7.2, fontFamily: "Helvetica-Bold", textAlign: "center" },
  td: { fontSize: 7.6, textAlign: "center" },
  checkboxRow: { flexDirection: "row", justifyContent: "center", gap: 2 },
  smallCase: {
    width: 8,
    height: 8,
    borderWidth: 0.7,
    borderColor: couleurs.filet,
    alignItems: "center",
    justifyContent: "center",
  },
  caseX: { fontSize: 6.4, fontFamily: "Helvetica-Bold", lineHeight: 1 },
  doubleCol: { flexDirection: "row", gap: 10 },
  elementRow: { flexDirection: "row", alignItems: "center", paddingVertical: 1.5, width: "50%" },
  elementLabel: { fontSize: 7.2, flex: 1 },
});

function checkRow(options: string[], selected?: string | null) {
  return (
    <View style={s.checkboxRow}>
      {options.map((option) => {
        const coche = (selected ?? "").toLowerCase().startsWith(option.toLowerCase().slice(0, 3));
        return (
          <View key={option} style={{ alignItems: "center", marginHorizontal: 1 }}>
            <View style={s.smallCase}>{coche ? <Text style={s.caseX}>X</Text> : null}</View>
          </View>
        );
      })}
    </View>
  );
}

function detailPneus(value: unknown): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, string>;
  return {};
}
function detailJantes(value: unknown): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, string>;
  return {};
}
function detailDocuments(value: unknown): Record<string, boolean> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, boolean>;
  return {};
}
function detailInterieur(value: unknown): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, string>;
  return {};
}
function detailElements(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  return [];
}

export function FicheEnregistrementPdf({ data }: { data: any }) {
  const fiche = data;
  const or = fiche.ordreReparation ?? {};
  const vehicle = or.vehicle ?? {};
  const client = vehicle.client ?? {};
  const pneus = detailPneus(fiche.etatPneus);
  const jantes = detailJantes(fiche.etatJantes);
  const documents = detailDocuments(fiche.documents);
  const interieur = detailInterieur(fiche.interieur);
  const elements = detailElements(fiche.elementsAbimes);

  return (
    <DocumentCps>
      <CpsPage>
        <Text style={cpsStyles.titre}>FICHE DE CONTRÔLE ENTRÉE VÉHICULE AU GARAGE</Text>
        <Text style={{ fontSize: 7.6, color: couleurs.gris, textAlign: "center", marginBottom: 7 }}>
          N° {fiche.numero} · OR {or.numeroOR ?? "—"} · Reçue le {formatDate(fiche.dateEntree)}
        </Text>

        {/* Ligne 1 */}
        <View style={s.metaTable}>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Date</Text>
            <Text style={s.metaValue}>{formatDate(fiche.dateEntree)}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Immatriculation</Text>
            <Text style={s.metaValue}>{fiche.immatriculation || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Marque</Text>
            <Text style={s.metaValue}>{fiche.vehiculeMarque || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Kilométrage</Text>
            <Text style={s.metaValue}>{Number(fiche.kilometrage ?? 0).toLocaleString("fr-FR")} km</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Client</Text>
            <Text style={s.metaValue}>{fiche.clientNom || client.nom || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>N° DS</Text>
            <Text style={s.metaValue}>{fiche.numeroDS || or.numeroOR || "—"}</Text>
          </View>
        </View>

        {/* Identité véhicule */}
        <View style={s.metaTable}>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Modèle</Text>
            <Text style={s.metaValue}>{fiche.vehiculeModele || vehicle.modele || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>N° châssis</Text>
            <Text style={s.metaValue}>{fiche.numeroChassis || vehicle.numeroChassis || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Carburant</Text>
            <Text style={s.metaValue}>{fiche.carburant || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>1re mise en circulation</Text>
            <Text style={s.metaValue}>
              {fiche.datePremiereMiseCirculation ? formatDate(fiche.datePremiereMiseCirculation) : "—"}
            </Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Service</Text>
            <Text style={s.metaValue}>{fiche.service || "—"}</Text>
          </View>
          <View style={s.metaCell}>
            <Text style={s.metaLabel}>Téléphone</Text>
            <Text style={s.metaValue}>{fiche.clientTelephone || client.telephone || "—"}</Text>
          </View>
        </View>

        {/* Pannes déclarées */}
        <View style={[cpsStyles.encadre, { minHeight: 34 }]}>
          <Text style={cpsStyles.blocTitre}>Pannes déclarées par le client</Text>
          <Text style={cpsStyles.texte}>{fiche.pannesDeclarees || "—"}</Text>
        </View>

        {/* État du véhicule */}
        <Text style={cpsStyles.blocTitre}>État du véhicule</Text>
        <View style={s.doubleCol}>
          <View style={{ flex: 1 }}>
            <View style={s.tableTitle}><Text>Pneus</Text></View>
            <View style={{ flexDirection: "row", borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0 }}>
              <View style={{ width: 40, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                <Text style={{ fontSize: 6.8 }}>Position</Text>
              </View>
              {ETATS_PNEU.map((etat) => (
                <View key={etat} style={{ flex: 1, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                  <Text style={s.th}>{etat}</Text>
                </View>
              ))}
            </View>
            {PNEUS.map((pos) => {
              const valeur = pneus[pos] ?? "";
              return (
                <View key={pos} style={{ flexDirection: "row", borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0, alignItems: "center" }}>
                  <View style={{ width: 40, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                    <Text style={{ fontSize: 7 }}>{pos}</Text>
                  </View>
                  {ETATS_PNEU.map((etat) => (
                    <View key={etat} style={{ flex: 1, borderRightWidth: 0.5, borderRightColor: "#999", alignItems: "center", paddingVertical: 2 }}>
                      <View style={s.smallCase}>{valeur === etat ? <Text style={s.caseX}>X</Text> : null}</View>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.tableTitle}><Text>Jantes</Text></View>
            <View style={{ flexDirection: "row", borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0 }}>
              <View style={{ width: 40, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                <Text style={{ fontSize: 6.8 }}>Position</Text>
              </View>
              {ETATS_JANTE.map((etat) => (
                <View key={etat} style={{ flex: 1, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                  <Text style={s.th}>{etat}</Text>
                </View>
              ))}
            </View>
            {JANTES.map((pos) => {
              const valeur = jantes[pos] ?? "";
              return (
                <View key={pos} style={{ flexDirection: "row", borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0, alignItems: "center" }}>
                  <View style={{ width: 40, borderRightWidth: 0.5, borderRightColor: "#999", padding: 2 }}>
                    <Text style={{ fontSize: 7 }}>{pos}</Text>
                  </View>
                  {ETATS_JANTE.map((etat) => (
                    <View key={etat} style={{ flex: 1, borderRightWidth: 0.5, borderRightColor: "#999", alignItems: "center", paddingVertical: 2 }}>
                      <View style={s.smallCase}>{valeur === etat ? <Text style={s.caseX}>X</Text> : null}</View>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
          <View style={{ width: 130 }}>
            <View style={s.tableTitle}><Text>Documents / équipements</Text></View>
            <View style={{ borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0, padding: 3 }}>
              {DOCUMENTS.map(([key, label]) => (
                <View key={key} style={{ flexDirection: "row", alignItems: "center", marginBottom: 1.5 }}>
                  <View style={s.smallCase}>{documents[key] ? <Text style={s.caseX}>X</Text> : null}</View>
                  <Text style={{ fontSize: 6.9, marginLeft: 3 }}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Intérieur et éléments abîmés */}
        <View style={[s.doubleCol, { marginTop: 6 }]}>
          <View style={{ width: 165 }}>
            <View style={s.tableTitle}><Text>Intérieur</Text></View>
            <View style={{ borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0 }}>
              {INTERIEUR.map(([key, label]) => {
                const valeur = interieur[key] ?? "";
                return (
                  <View key={key} style={{ flexDirection: "row", alignItems: "center", borderBottomWidth: 0.3, borderBottomColor: "#bbb", paddingVertical: 1.5 }}>
                    <Text style={{ width: 62, fontSize: 6.9 }}>{label}</Text>
                    {ETATS_INTERIEUR.map((etat) => (
                      <View key={etat} style={{ flex: 1, alignItems: "center" }}>
                        <View style={s.smallCase}>{valeur === etat ? <Text style={s.caseX}>X</Text> : null}</View>
                      </View>
                    ))}
                  </View>
                );
              })}
              <View style={{ flexDirection: "row", paddingVertical: 1 }}>
                <Text style={{ width: 62, fontSize: 6.9 }} />
                {ETATS_INTERIEUR.map((etat) => (
                  <Text key={etat} style={{ flex: 1, textAlign: "center", fontSize: 5.6, color: couleurs.gris }}>{etat}</Text>
                ))}
              </View>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <View style={s.tableTitle}><Text>Cocher les éléments abîmés</Text></View>
            <View style={{ borderWidth: 0.8, borderColor: couleurs.filet, borderTopWidth: 0, padding: 3 }}>
              {Array.from({ length: Math.ceil(ELEMENTS.length / 2) }).map((_, index) => (
                <View key={index} style={{ flexDirection: "row" }}>
                  {[ELEMENTS[index], ELEMENTS[index + Math.ceil(ELEMENTS.length / 2)]].filter(Boolean).map((element) => (
                    <View key={element} style={s.elementRow}>
                      <View style={s.smallCase}>{elements.includes(element) ? <Text style={s.caseX}>X</Text> : null}</View>
                      <Text style={s.elementLabel}>{element}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Commentaires */}
        <View style={[cpsStyles.encadre, { marginTop: 6, minHeight: 28 }]}>
          <Text style={cpsStyles.blocTitre}>Commentaire / objet de valeur dans le véhicule</Text>
          <Text style={cpsStyles.texte}>
            {[fiche.commentaires, fiche.objetsValeur, fiche.informationsComplementaires].filter(Boolean).join(" — ") || "—"}
          </Text>
        </View>

        {/* Carburant */}
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
          <Text style={{ fontSize: 7.4, fontFamily: "Helvetica-Bold", width: 110 }}>NIVEAU DE CARBURANT</Text>
          {CARBURANTS.map((niveau) => (
            <View key={niveau} style={{ flexDirection: "row", alignItems: "center", marginRight: 8 }}>
              <View style={s.smallCase}>
                {fiche.niveauCarburant === niveau ? <Text style={s.caseX}>X</Text> : null}
              </View>
              <Text style={{ fontSize: 7, marginLeft: 2 }}>{niveau}</Text>
            </View>
          ))}
        </View>

        {/* Signatures */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
          <BlocSignature titre="RÉCEPTIONNISTE" nom={fiche.receptionnisteNom} signature={fiche.signatureReceptionniste} />
          <BlocSignature titre="CHAUFFEUR" nom={fiche.chauffeurNom} signature={fiche.signatureChauffeur} />
          <BlocSignature titre="RESPONSABLE GARAGE" nom={fiche.responsableGarageNom} signature={fiche.signatureResponsable} />
        </View>
      </CpsPage>
    </DocumentCps>
  );
}
