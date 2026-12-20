"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SignaturePad } from "@/components/ordres/signature-pad";
import { enregistrerExpertise } from "@/lib/actions/processus";

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

function Champ({
  label,
  id,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Bloc({ titre, texte }: { titre: string; texte?: string | null }) {
  return (
    <div className="rounded-lg border bg-muted/20 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{titre}</p>
      <p className="mt-1 whitespace-pre-line text-sm">{texte?.trim() || "Non renseigné"}</p>
    </div>
  );
}

function Zone({
  label,
  id,
  value,
  onChange,
  rows = 3,
  placeholder,
  aide,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  aide?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {aide ? <p className="text-[11px] text-muted-foreground">{aide}</p> : null}
      <Textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/**
 * Fiche 2 du processus : rapport d'expertise technique structuré, distinct de la
 * fiche de renseignement, + fiche de diagnostic atelier (fiche de travail CPS).
 */
export function ExpertisePanel({
  dossier,
  actions,
}: {
  dossier: any;
  actions?: Record<string, boolean>;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const expertise = dossier.ficheExpertise;
  const fiche = dossier.ficheEnregistrement;
  const client = dossier.vehicle?.client;
  const [edition, setEdition] = useState(!expertise);
  const [signatureMecanicien, setSignatureMecanicien] = useState<string | null>(expertise?.signatureMecanicien ?? null);
  const [signatureChefGarage, setSignatureChefGarage] = useState<string | null>(expertise?.signatureChefGarage ?? null);
  const peut = (cle: string) => actions?.[cle] !== false;
  const [taches, setTaches] = useState<{ description: string; heures: string }[]>(
    Array.isArray(expertise?.taches) && expertise.taches.length
      ? expertise.taches.map((t: any) => ({ description: t.description ?? "", heures: t.heures != null ? String(t.heures) : "" }))
      : [{ description: "", heures: "" }]
  );

  const [form, setForm] = useState({
    dateExpertise: expertise?.dateExpertise ? String(expertise.dateExpertise).slice(0, 10) : new Date().toISOString().slice(0, 10),
    clientNom: expertise?.clientNom ?? client?.nom ?? "",
    vehiculeMarque: expertise?.vehiculeMarque ?? dossier.vehicle?.marque ?? "",
    vehiculeModele: expertise?.vehiculeModele ?? dossier.vehicle?.modele ?? "",
    immatriculation: expertise?.immatriculation ?? dossier.vehicle?.matricule ?? "",
    numeroChassis: expertise?.numeroChassis ?? dossier.vehicle?.numeroChassis ?? "",
    datePremiereMiseCirculation: expertise?.datePremiereMiseCirculation ? String(expertise.datePremiereMiseCirculation).slice(0, 10) : "",
    kilometrage: String(expertise?.kilometrage ?? dossier.kilometrage ?? ""),
    carburant: expertise?.carburant ?? fiche?.carburant ?? "Diesel",
    puissanceFiscale: expertise?.puissanceFiscale ?? "",
    numeroMoteur: expertise?.numeroMoteur ?? "",
    typeVehicule: expertise?.typeVehicule ?? fiche?.typeVehicule ?? "",
    couleur: expertise?.couleur ?? "",
    mission: expertise?.mission ?? "",
    problemesConstates: expertise?.problemesConstates ?? fiche?.pannesDeclarees ?? "",
    analyse: expertise?.analyse ?? "",
    recommandations: expertise?.recommandations ?? "",
    heuresEstimees: expertise?.heuresEstimees != null ? String(expertise.heuresEstimees) : "",
    priorite: expertise?.priorite ?? "Normale",
    mecanicienNom: expertise?.mecanicienNom ?? "",
    etatCarrosserie: expertise?.etatCarrosserie ?? "",
    equipementsInterieur: expertise?.equipementsInterieur ?? "",
    eclairage: expertise?.eclairage ?? "",
    pneumatiques: expertise?.pneumatiques ?? "",
    freinage: expertise?.freinage ?? "",
    suspension: expertise?.suspension ?? "",
    transmission: expertise?.transmission ?? "",
    compartimentMoteur: expertise?.compartimentMoteur ?? "",
    essaiRoutier: expertise?.essaiRoutier ?? "",
    conclusion: expertise?.conclusion ?? "",
    typeIntervention: expertise?.typeIntervention ?? "Maintenance",
    accessoiresVehicule: expertise?.accessoiresVehicule ?? "",
    outils: expertise?.outils ?? "",
    accessoiresEntree: expertise?.accessoiresEntree ?? "",
    accessoiresSortie: expertise?.accessoiresSortie ?? "",
    prochainControle: expertise?.prochainControle ? String(expertise.prochainControle).slice(0, 10) : "",
    receptionFinaleNom: expertise?.receptionFinaleNom ?? "",
    receptionFinaleDate: expertise?.receptionFinaleDate ? String(expertise.receptionFinaleDate).slice(0, 10) : "",
    radioVhf: Boolean(expertise?.radioVhf),
    cric: Boolean(expertise?.cric),
    autoRadio: Boolean(expertise?.autoRadio),
    cleMoteur: Boolean(expertise?.cleMoteur),
  });

  function maj(champ: keyof typeof form, valeur: string | boolean) {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
  }

  function majTache(index: number, champ: "description" | "heures", valeur: string) {
    setTaches((prev) => prev.map((t, i) => (i === index ? { ...t, [champ]: valeur } : t)));
  }

  function soumettre() {
    if (!form.mission.trim()) {
      toast.error("Renseignez la mission d'expertise.");
      return;
    }
    demarrer(async () => {
      const resultat = await enregistrerExpertise(dossier.id, {
        ...form,
        taches: taches
          .filter((t) => t.description.trim())
          .map((t) => ({ description: t.description.trim(), heures: t.heures === "" ? null : Number(t.heures) })),
        signatureMecanicien,
        signatureChefGarage,
      });
      if ("error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success("Rapport d'expertise enregistré — le dossier passe au devis.");
      setEdition(false);
      router.refresh();
    });
  }

  const btnPdf = (href: string, label: string) => (
    <Button variant="outline" size="sm" nativeButton={false} render={<a href={href} target="_blank" rel="noreferrer" />}>
      <Download className="mr-1 h-4 w-4" /> {label}
    </Button>
  );

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Fiche 02 · Rapport d&apos;expertise technique du véhicule</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {expertise
                ? `Rapport ${expertise.numero} · validé le ${new Date(expertise.dateExpertise).toLocaleDateString("fr-FR")}${expertise.mecanicienNom ? ` par ${expertise.mecanicienNom}` : ""}`
                : "Fiche séparée de la fiche de renseignement : constats par organe, essai routier et conclusion."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {expertise ? btnPdf(`/api/pdf/processus/expertise/${expertise.id}`, "PDF rapport") : null}
            {expertise && !edition ? <Button variant="outline" size="sm" onClick={() => setEdition(true)}>Modifier</Button> : null}
          </div>
        </CardHeader>
        <CardContent>
          {expertise && !edition ? (
            <div className="space-y-4">
              <div className="grid gap-2 rounded-lg border bg-muted/20 p-3 text-xs sm:grid-cols-3 lg:grid-cols-4">
                <Info label="Date d'expertise" valeur={new Date(expertise.dateExpertise).toLocaleDateString("fr-FR")} />
                <Info label="Kilométrage" valeur={expertise.kilometrage ? `${Number(expertise.kilometrage).toLocaleString("fr-FR")} km` : "—"} />
                <Info label="Carburant" valeur={expertise.carburant || "—"} />
                <Info label="Type de véhicule" valeur={expertise.typeVehicule || "—"} />
                <Info label="Marque / Modèle" valeur={`${expertise.vehiculeMarque || ""} ${expertise.vehiculeModele || ""}`.trim() || "—"} />
                <Info label="Immatriculation" valeur={expertise.immatriculation || "—"} />
                <Info label="N° châssis" valeur={expertise.numeroChassis || "—"} />
                <Info label="N° moteur" valeur={expertise.numeroMoteur || "—"} />
                <Info label="Puissance fiscale" valeur={expertise.puissanceFiscale || "—"} />
                <Info label="Couleur" valeur={expertise.couleur || "—"} />
                <Info label="1re mise en circulation" valeur={expertise.datePremiereMiseCirculation ? new Date(expertise.datePremiereMiseCirculation).toLocaleDateString("fr-FR") : "—"} />
                <Info label="Mécanicien" valeur={expertise.mecanicienNom || "—"} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Priorité : {expertise.priorite || "Normale"}</Badge>
                {expertise.heuresEstimees ? <Badge variant="outline">{Number(expertise.heuresEstimees)} h estimées</Badge> : null}
                <Badge variant="outline">Intervention : {expertise.typeIntervention || "Maintenance"}</Badge>
              </div>
              <Bloc titre="Mission" texte={expertise.mission} />
              <Bloc titre="Observations générales / problèmes constatés" texte={expertise.problemesConstates} />
              <Bloc titre="Analyse et commentaires" texte={expertise.analyse} />
              <div className="grid gap-3 md:grid-cols-2">
                <Bloc titre="Carrosserie du véhicule" texte={expertise.etatCarrosserie} />
                <Bloc titre="Équipements et état intérieur" texte={expertise.equipementsInterieur} />
                <Bloc titre="Feux et signalisation" texte={expertise.eclairage} />
                <Bloc titre="Pneumatiques" texte={expertise.pneumatiques} />
                <Bloc titre="Système de freinage" texte={expertise.freinage} />
                <Bloc titre="Suspension" texte={expertise.suspension} />
                <Bloc titre="Transmission" texte={expertise.transmission} />
                <Bloc titre="Compartiment moteur" texte={expertise.compartimentMoteur} />
              </div>
              <Bloc titre="Test de conduite / essai routier" texte={expertise.essaiRoutier} />
              <Bloc titre="Recommandations" texte={expertise.recommandations} />
              <Bloc titre="Conclusions" texte={expertise.conclusion} />
              <div className="grid gap-4 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
                <SignatureView titre="Le mécanicien" nom={expertise.mecanicienNom} signature={expertise.signatureMecanicien} />
                <SignatureView titre="Le chef de garage" nom="Le chef de garage" signature={expertise.signatureChefGarage} />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Identité du véhicule</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <Champ label="Date d'expertise" id="dateExpertise" type="date" value={form.dateExpertise} onChange={(v) => maj("dateExpertise", v)} />
                  <Champ label="Kilométrage compteur" id="kilometrage" value={form.kilometrage} onChange={(v) => maj("kilometrage", v)} />
                  <Champ label="Carburant" id="carburant" value={form.carburant} onChange={(v) => maj("carburant", v)} />
                  <Champ label="Marque" id="vehiculeMarque" value={form.vehiculeMarque} onChange={(v) => maj("vehiculeMarque", v)} />
                  <Champ label="Modèle" id="vehiculeModele" value={form.vehiculeModele} onChange={(v) => maj("vehiculeModele", v)} />
                  <Champ label="Immatriculation" id="immatriculation" value={form.immatriculation} onChange={(v) => maj("immatriculation", v)} />
                  <Champ label="N° châssis" id="numeroChassis" value={form.numeroChassis} onChange={(v) => maj("numeroChassis", v)} />
                  <Champ label="N° moteur" id="numeroMoteur" value={form.numeroMoteur} onChange={(v) => maj("numeroMoteur", v)} />
                  <Champ label="Puissance fiscale" id="puissanceFiscale" value={form.puissanceFiscale} onChange={(v) => maj("puissanceFiscale", v)} />
                  <Champ label="Type de véhicule" id="typeVehicule" value={form.typeVehicule} onChange={(v) => maj("typeVehicule", v)} placeholder="HARD TOP, PICK UP, AMBULANCE…" />
                  <Champ label="Couleur" id="couleur" value={form.couleur} onChange={(v) => maj("couleur", v)} />
                  <Champ label="1re mise en circulation" id="datePremiereMiseCirculation" type="date" value={form.datePremiereMiseCirculation} onChange={(v) => maj("datePremiereMiseCirculation", v)} />
                </div>
              </div>

              <Zone label="Mission d'expertise *" id="mission" value={form.mission} onChange={(v) => maj("mission", v)} placeholder="Expertise du véhicule ; identification, examen de la carrosserie et de la mécanique, essai routier." />
              <Zone label="Observations générales / problèmes constatés" id="problemesConstates" value={form.problemesConstates} onChange={(v) => maj("problemesConstates", v)} rows={3} placeholder="Synthèse des symptômes signalés et des constats généraux." />
              <Zone label="Analyse et commentaires" id="analyse" value={form.analyse} onChange={(v) => maj("analyse", v)} rows={3} placeholder="Après examen visuel et démontage de certains éléments, nous constatons…" />

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Examen technique par organe</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <Zone label="Carrosserie du véhicule" id="etatCarrosserie" value={form.etatCarrosserie} onChange={(v) => maj("etatCarrosserie", v)} placeholder="Pare-brise, pare-chocs, ailes, portes, capot, rétroviseurs, rayures…" />
                  <Zone label="Équipements et état intérieur" id="equipementsInterieur" value={form.equipementsInterieur} onChange={(v) => maj("equipementsInterieur", v)} placeholder="Sièges, tapisseries, ceintures, climatisation, autoradio, éclairage habitacle…" />
                  <Zone label="Feux et signalisation" id="eclairage" value={form.eclairage} onChange={(v) => maj("eclairage", v)} placeholder="Feux avant/arrière, stop, recul, antibrouillards, clignotants…" />
                  <Zone label="Pneumatiques" id="pneumatiques" value={form.pneumatiques} onChange={(v) => maj("pneumatiques", v)} placeholder="État et usure des pneus AV/AR, roue de secours, pression…" />
                  <Zone label="Système de freinage" id="freinage" value={form.freinage} onChange={(v) => maj("freinage", v)} placeholder="Plaquettes, disques, mâchoires, liquide, frein à main, comportement au freinage…" />
                  <Zone label="Suspension" id="suspension" value={form.suspension} onChange={(v) => maj("suspension", v)} placeholder="Amortisseurs, silentblocs, ressorts, rotules, biellettes…" />
                  <Zone label="Transmission" id="transmission" value={form.transmission} onChange={(v) => maj("transmission", v)} placeholder="Embrayage, boîte, ponts, cardans, roulements, jeu…" />
                  <Zone label="Compartiment moteur" id="compartimentMoteur" value={form.compartimentMoteur} onChange={(v) => maj("compartimentMoteur", v)} placeholder="Fuites, courroies, filtres, niveaux (huile, frein, direction, refroidissement)…" />
                </div>
              </div>

              <Zone label="Test de conduite / essai routier" id="essaiRoutier" value={form.essaiRoutier} onChange={(v) => maj("essaiRoutier", v)} placeholder="Démarrage, tenue de route, passage des vitesses, vibrations, freinage, 4x4…" />
              <Zone label="Recommandations" id="recommandations" value={form.recommandations} onChange={(v) => maj("recommandations", v)} rows={2} placeholder="Immobiliser le véhicule, remplacer les pièces usées…" />
              <Zone label="Conclusions" id="conclusion" value={form.conclusion} onChange={(v) => maj("conclusion", v)} rows={2} placeholder="L’ensemble des éléments fournis et les constatations réalisées permettent d’affirmer que…" />
              <div className="grid gap-3 sm:grid-cols-3">
                <Champ label="Heures estimées" id="heuresEstimees" type="number" value={form.heuresEstimees} onChange={(v) => maj("heuresEstimees", v)} />
                <div className="space-y-1.5">
                  <Label htmlFor="priorite">Priorité</Label>
                  <select id="priorite" className={selectClass} value={form.priorite} onChange={(e) => maj("priorite", e.target.value)}>
                    <option>Basse</option><option>Normale</option><option>Haute</option><option>Urgente</option>
                  </select>
                </div>
                <Champ label="Mécanicien" id="mecanicienNom" value={form.mecanicienNom} onChange={(v) => maj("mecanicienNom", v)} />
              </div>
              <div className="grid gap-4 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
                <SignatureEdit titre="Signature du mécanicien" signature={signatureMecanicien} onSign={setSignatureMecanicien} />
                <SignatureEdit titre="Signature du chef de garage" signature={signatureChefGarage} onSign={setSignatureChefGarage} />
                {expertise ? <Button variant="ghost" onClick={() => setEdition(false)}>Annuler</Button> : null}
                {peut("dossier.expertise") ? (
                  <Button onClick={soumettre} disabled={enCours}>{enCours ? "Enregistrement…" : "Valider l'expertise et passer au devis"}</Button>
                ) : (
                  <p className="text-xs text-muted-foreground">Action non autorisée pour votre compte.</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fiche de diagnostic atelier séparée */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Fiche 03 · Diagnostic atelier (fiche de travail CPS)</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Document atelier distinct : type d’intervention, tâches réalisées, accessoires entrés/sortis,
              contrôle final et réception.
            </p>
          </div>
          <div className="flex gap-2">
            {expertise ? btnPdf(`/api/pdf/processus/diagnostic/${expertise.id}`, "PDF diagnostic") : null}
            {expertise && !edition ? <Button variant="outline" size="sm" onClick={() => setEdition(true)}>Modifier</Button> : null}
          </div>
        </CardHeader>
        <CardContent>
          {expertise && !edition ? (
            <div className="space-y-4">
              <div className="grid gap-2 rounded-lg border bg-muted/20 p-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Type d'intervention" valeur={expertise.typeIntervention || "Maintenance"} />
                <Info label="Prochain contrôle" valeur={expertise.prochainControle ? new Date(expertise.prochainControle).toLocaleDateString("fr-FR") : "—"} />
                <Info label="Réception finale" valeur={expertise.receptionFinaleNom || "—"} />
                <Info label="Date réception finale" valeur={expertise.receptionFinaleDate ? new Date(expertise.receptionFinaleDate).toLocaleDateString("fr-FR") : "—"} />
                <Info label="Accessoires véhicule" valeur={expertise.accessoiresVehicule || "—"} />
                <Info label="Outils" valeur={expertise.outils || "—"} />
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="outline">Radio VHF : {expertise.radioVhf ? "oui" : "non"}</Badge>
                <Badge variant="outline">Cric : {expertise.cric ? "oui" : "non"}</Badge>
                <Badge variant="outline">Auto-radio : {expertise.autoRadio ? "oui" : "non"}</Badge>
                <Badge variant="outline">Clé moteur : {expertise.cleMoteur ? "oui" : "non"}</Badge>
              </div>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Tâches effectuées</p>
                {Array.isArray(expertise.taches) && expertise.taches.length ? (
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-2">N°</th><th className="p-2">Description des tâches</th><th className="p-2 text-right">Heures</th></tr></thead>
                    <tbody>
                      {expertise.taches.map((t: any, i: number) => (
                        <tr key={i} className="border-t"><td className="p-2 text-xs">{i + 1}</td><td className="p-2">{t.description}</td><td className="p-2 text-right">{t.heures != null ? `${t.heures} h` : "—"}</td></tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="text-sm text-muted-foreground">Aucune tâche renseignée.</p>}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Bloc titre="Accessoires à l'entrée" texte={expertise.accessoiresEntree} />
                <Bloc titre="Accessoires à la sortie" texte={expertise.accessoiresSortie} />
              </div>
              <div className="grid gap-4 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Réception finale — partenaire / chauffeur</p>
                  <p className="mt-1 text-sm">{expertise.receptionFinaleNom || "Nom non renseigné"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Signature apposée manuellement sur la fiche imprimée.</p>
                </div>
                <SignatureView titre="Chef de garage CPS" nom="Le chef de garage" signature={expertise.signatureChefGarage} />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="typeIntervention">Type d&apos;intervention</Label>
                  <select id="typeIntervention" className={selectClass} value={form.typeIntervention} onChange={(e) => maj("typeIntervention", e.target.value)}>
                    <option>Maintenance</option><option>Réparation</option><option>Accident</option><option>Pneu</option><option>Autres</option>
                  </select>
                </div>
                <Champ label="Prochain contrôle" id="prochainControle" type="date" value={form.prochainControle} onChange={(v) => maj("prochainControle", v)} />
                <Champ label="Accessoires du véhicule" id="accessoiresVehicule" value={form.accessoiresVehicule} onChange={(v) => maj("accessoiresVehicule", v)} placeholder="Roue de secours, outils, radio VHF…" />
                <Champ label="Outils" id="outils" value={form.outils} onChange={(v) => maj("outils", v)} />
              </div>
              <div className="flex flex-wrap gap-4">
                {([['radioVhf', 'Radio VHF'], ['cric', 'Cric'], ['autoRadio', 'Auto-radio'], ['cleMoteur', 'Clé moteur']] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => maj(key, e.target.checked)} /> {label}
                  </label>
                ))}
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tâches effectuées</p>
                  <Button variant="outline" size="sm" onClick={() => setTaches((prev) => [...prev, { description: "", heures: "" }])}><Plus className="mr-1 h-4 w-4" /> Ajouter une tâche</Button>
                </div>
                <div className="space-y-2">
                  {taches.map((t, i) => (
                    <div key={i} className="grid gap-2 sm:grid-cols-[28px_1fr_110px_36px]">
                      <span className="flex h-9 items-center justify-center text-xs text-muted-foreground">{i + 1}</span>
                      <Input value={t.description} placeholder="Description de la tâche (ex. VIDANGE HUILE MOTEUR)" onChange={(e) => majTache(i, "description", e.target.value)} />
                      <Input type="number" step="0.25" min="0" value={t.heures} placeholder="Heures" onChange={(e) => majTache(i, "heures", e.target.value)} />
                      <Button variant="ghost" size="icon" onClick={() => setTaches((prev) => prev.filter((_, j) => j !== i))} aria-label="Supprimer la tâche"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Zone label="Accessoires à l'entrée" id="accessoiresEntree" value={form.accessoiresEntree} onChange={(v) => maj("accessoiresEntree", v)} rows={2} placeholder="Enumérer tous les accessoires venus avec le véhicule." />
                <Zone label="Accessoires à la sortie" id="accessoiresSortie" value={form.accessoiresSortie} onChange={(v) => maj("accessoiresSortie", v)} rows={2} placeholder="Enumérer tous les accessoires sortis avec le véhicule." />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Champ label="Réception finale — nom du partenaire / chauffeur" id="receptionFinaleNom" value={form.receptionFinaleNom} onChange={(v) => maj("receptionFinaleNom", v)} />
                <Champ label="Date de réception finale" id="receptionFinaleDate" type="date" value={form.receptionFinaleDate} onChange={(v) => maj("receptionFinaleDate", v)} />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-lg border bg-muted/20 p-3">
                <p className="max-w-sm text-xs text-muted-foreground">
                  La signature de réception finale (partenaire / chauffeur) est apposée manuellement sur la fiche imprimée.
                </p>
                {peut("dossier.expertise") ? (
                  <Button onClick={soumettre} disabled={enCours}>{enCours ? "Enregistrement…" : "Enregistrer le diagnostic et l'expertise"}</Button>
                ) : (<p className="text-xs text-muted-foreground">Action non autorisée pour votre compte.</p>)}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, valeur }: { label: string; valeur?: string | null }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{valeur || "—"}</p>
    </div>
  );
}

function SignatureEdit({ titre, signature, onSign }: { titre: string; signature: string | null; onSign: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{titre}</p>
      <SignaturePad label={signature ? "Signature capturée" : titre} onSign={onSign} />
      {signature ? <img src={signature} alt={titre} className="h-12 max-w-[180px] object-contain" /> : null}
    </div>
  );
}

function SignatureView({ titre, nom, signature }: { titre: string; nom?: string | null; signature?: string | null }) {
  return (
    <div>
      <p className="text-xs font-medium">{titre}</p>
      {signature ? <img src={signature} alt={titre} className="mt-1 h-14 max-w-[200px] object-contain" /> : <p className="mt-1 text-xs text-muted-foreground">Non signé</p>}
      <p className="mt-1 text-xs">{nom || "Nom & signature"}</p>
    </div>
  );
}
