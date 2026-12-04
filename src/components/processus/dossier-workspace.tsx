"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, Circle, Download, FileText, Lock, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enregistrerExpertise } from "@/lib/actions/processus";
import { DossierEtapes } from "./dossier-etapes";
import { SignaturePad } from "@/components/ordres/signature-pad";

const ETAPES = [
  { cle: "ENREGISTREMENT", label: "Enregistrement" },
  { cle: "EXPERTISE", label: "Expertise" },
  { cle: "DEVIS", label: "Devis" },
  { cle: "BON_COMMANDE", label: "Bon de commande" },
  { cle: "PROFORMA", label: "Proforma" },
  { cle: "TRAVAUX", label: "Travaux" },
  { cle: "FACTURE", label: "Facture" },
  { cle: "LIVRAISON", label: "Livraison" },
] as const;

const selectClass = "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

const ONGLETS = [
  { cle: "fiche", label: "Fiche de renseignement", numero: 1 },
  { cle: "expertise", label: "Diagnostic / expertise", numero: 2 },
  { cle: "devis", label: "Devis", numero: 3 },
  { cle: "bc", label: "Bon de commande", numero: 4 },
  { cle: "proforma", label: "Proforma", numero: 5 },
  { cle: "travaux", label: "Travaux / facture", numero: 6 },
  { cle: "livraison", label: "Livraison", numero: 8 },
] as const;

export function DossierWorkspace({ dossier, actions }: { dossier: any; actions?: Record<string, boolean> }) {
  const peut = (cle: string) => actions?.[cle] !== false;
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const ongletInitial =
    dossier.etape === "EXPERTISE"
      ? "expertise"
      : dossier.etape === "DEVIS"
        ? "devis"
        : dossier.etape === "BON_COMMANDE"
          ? "bc"
          : dossier.etape === "PROFORMA"
            ? "proforma"
            : dossier.etape === "TRAVAUX" || dossier.etape === "FACTURE"
              ? "travaux"
              : dossier.etape === "LIVRAISON" || dossier.etape === "CLOTURE"
                ? "livraison"
                : "fiche";
  const [ongletActif, setOngletActif] = useState<string>(ongletInitial);
  const [editionExpertise, setEditionExpertise] = useState(!dossier.ficheExpertise);
  const [signatureMecanicien, setSignatureMecanicien] = useState<string | null>(dossier.ficheExpertise?.signatureMecanicien ?? null);
  const [signatureChefGarage, setSignatureChefGarage] = useState<string | null>(dossier.ficheExpertise?.signatureChefGarage ?? null);
  const etapeIndex = Math.max(0, ETAPES.findIndex((e) => e.cle === dossier.etape));
  const fiche = dossier.ficheEnregistrement;
  const expertise = dossier.ficheExpertise;
  const client = dossier.vehicle?.client;
  const [form, setForm] = useState({
    dateExpertise: new Date().toISOString().slice(0, 10),
    clientNom: expertise?.clientNom ?? client?.nom ?? "",
    vehiculeMarque: expertise?.vehiculeMarque ?? dossier.vehicle?.marque ?? "",
    vehiculeModele: expertise?.vehiculeModele ?? dossier.vehicle?.modele ?? "",
    immatriculation: expertise?.immatriculation ?? dossier.vehicle?.matricule ?? "",
    numeroChassis: expertise?.numeroChassis ?? dossier.vehicle?.numeroChassis ?? "",
    kilometrage: String(expertise?.kilometrage ?? dossier.kilometrage ?? ""),
    carburant: expertise?.carburant ?? fiche?.carburant ?? "Diesel",
    mission: expertise?.mission ?? "",
    problemesConstates: expertise?.problemesConstates ?? fiche?.pannesDeclarees ?? "",
    analyse: expertise?.analyse ?? "",
    recommandations: expertise?.recommandations ?? "",
    heuresEstimees: expertise?.heuresEstimees ? String(expertise.heuresEstimees) : "",
    priorite: expertise?.priorite ?? "Normale",
    mecanicienNom: expertise?.mecanicienNom ?? "",
  });

  function maj(champ: keyof typeof form, valeur: string) {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
  }

  function soumettreExpertise() {
    if (!form.mission.trim()) {
      toast.error("Renseignez la mission d'expertise.");
      return;
    }
    demarrer(async () => {
      const resultat = await enregistrerExpertise(dossier.id, {
        ...form,
        signatureMecanicien,
        signatureChefGarage,
      });
      if ("error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success("Expertise enregistrée — le dossier passe au devis.");
      setEditionExpertise(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* En-tête dossier */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-2" nativeButton={false} render={<Link href="/dossiers" />}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Dossiers
          </Button>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Dossier {dossier.numeroOR} · {new Date(dossier.dateEntree).toLocaleDateString("fr-FR")}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {client?.prenom} {client?.nom} — {dossier.vehicle?.marque} {dossier.vehicle?.modele}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {dossier.vehicle?.matricule} · {dossier.vehicle?.numeroChassis || "N° châssis non renseigné"} ·{" "}
            {Number(dossier.kilometrage).toLocaleString("fr-FR")} km
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-sm">{ETAPES[etapeIndex]?.label ?? "Enregistrement"}</Badge>
          <Button variant="outline" nativeButton={false} render={<Link href={`/ordres/${dossier.id}`} />}>
            <Wrench className="mr-1 h-4 w-4" />
            Vue atelier
          </Button>
        </div>
      </div>

      {/* Stepper */}
      <div className="overflow-x-auto rounded-xl border bg-card p-3">
        <div className="flex min-w-[760px] items-center">
          {ETAPES.map((etape, index) => {
            const complete = index < etapeIndex;
            const actuelle = index === etapeIndex;
            return (
              <div key={etape.cle} className="flex flex-1 items-center">
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                      complete
                        ? "border-primary bg-primary text-primary-foreground"
                        : actuelle
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span className={`w-20 text-[11px] leading-tight ${actuelle ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                    {etape.label}
                  </span>
                </div>
                {index < ETAPES.length - 1 && (
                  <span className={`mx-2 mb-5 h-0.5 flex-1 ${index < etapeIndex ? "bg-primary" : "bg-border"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Onglets des documents du processus — même logique que le dossier papier */}
      <div className="overflow-x-auto rounded-xl border bg-card p-1.5">
        <div className="flex min-w-[820px] gap-1">
          {ONGLETS.map((onglet) => {
            const actif = onglet.cle === ongletActif;
            const etapeOnglet = ETAPES.findIndex((e) => {
              if (onglet.cle === "fiche") return e.cle === "ENREGISTREMENT";
              if (onglet.cle === "expertise") return e.cle === "EXPERTISE";
              if (onglet.cle === "devis") return e.cle === "DEVIS";
              if (onglet.cle === "bc") return e.cle === "BON_COMMANDE";
              if (onglet.cle === "proforma") return e.cle === "PROFORMA";
              if (onglet.cle === "travaux") return e.cle === "TRAVAUX" || e.cle === "FACTURE";
              return e.cle === "LIVRAISON";
            });
            const terminee = etapeOnglet >= 0 && etapeOnglet < etapeIndex;
            return (
              <button
                key={onglet.cle}
                type="button"
                onClick={() => setOngletActif(onglet.cle)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  actif
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    actif
                      ? "bg-primary-foreground/20"
                      : terminee
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {terminee && !actif ? <Check className="h-3 w-3" /> : onglet.numero}
                </span>
                <span className="whitespace-nowrap">{onglet.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <div className="space-y-6">
          {/* Étape 1 — Enregistrement */}
          {ongletActif === "fiche" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-base">1. Fiche d&apos;enregistrement</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Créée le {new Date(fiche?.dateEntree ?? dossier.dateEntree).toLocaleDateString("fr-FR")}</p>
              </div>
              <div className="flex gap-2">
                {fiche && peut("dossier.fiche") && (
                  <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/dossiers/${dossier.id}/fiche`} />}>
                    Modifier la fiche
                  </Button>
                )}
                {fiche && (
                  <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/fiche-enregistrement/${fiche.id}`} target="_blank" rel="noreferrer" />}>
                    <Download className="mr-1 h-4 w-4" />
                    Fiche PDF
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!fiche ? (
                <p className="text-sm text-muted-foreground">Fiche d&apos;enregistrement introuvable.</p>
              ) : (
                <>
                  <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <Info label="Client" valeur={`${client?.prenom ?? ""} ${client?.nom ?? ""}`.trim() || fiche.clientNom} />
                    <Info label="Téléphone" valeur={fiche.clientTelephone || client?.telephone} />
                    <Info label="Service" valeur={fiche.service} />
                    <Info label="Pannes déclarées" valeur={fiche.pannesDeclarees || "—"} className="sm:col-span-2" />
                    <Info label="État général" valeur={[fiche.commentaires, fiche.objetsValeur].filter(Boolean).join(" — ") || "—"} className="sm:col-span-2 lg:col-span-3" />
                  </div>
                  <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                    Signatures : réceptionniste {fiche.receptionnisteNom || "—"} · chauffeur {fiche.chauffeurNom || "—"} · responsable garage {fiche.responsableGarageNom || "—"}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          )}

          {/* Étape 2 — Expertise */}
          {ongletActif === "expertise" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-base">2. Fiche de diagnostic / expertise</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {expertise ? `Validée le ${new Date(expertise.dateExpertise).toLocaleDateString("fr-FR")} par ${expertise.mecanicienNom || "le mécanicien"}` : "À réaliser par l'atelier"}
                </p>
              </div>
              <div className="flex gap-2">
                {expertise && (
                  <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/expertise/${expertise.id}`} target="_blank" rel="noreferrer" />}>
                    <Download className="mr-1 h-4 w-4" />
                    PDF
                  </Button>
                )}
                {expertise && !editionExpertise && (
                  <Button variant="outline" size="sm" onClick={() => setEditionExpertise(true)}>Modifier</Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {expertise && !editionExpertise ? (
                <div className="space-y-3 text-sm">
                  <Info label="Mission" valeur={expertise.mission} />
                  <Info label="Problèmes constatés" valeur={expertise.problemesConstates || "—"} />
                  <Info label="Analyse" valeur={expertise.analyse || "—"} />
                  <Info label="Recommandations" valeur={expertise.recommandations || "—"} />
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Badge variant="outline">Priorité : {expertise.priorite || "Normale"}</Badge>
                    {expertise.heuresEstimees ? <Badge variant="outline">{expertise.heuresEstimees} h estimées</Badge> : null}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Champ label="Date d'expertise" id="dateExpertise" type="date" value={form.dateExpertise} onChange={(v) => maj("dateExpertise", v)} />
                    <Champ label="Kilométrage" id="kilometrage" value={form.kilometrage} onChange={(v) => maj("kilometrage", v)} />
                    <Champ label="Carburant" id="carburant" value={form.carburant} onChange={(v) => maj("carburant", v)} />
                    <Champ label="Marque" id="vehiculeMarque" value={form.vehiculeMarque} onChange={(v) => maj("vehiculeMarque", v)} />
                    <Champ label="Modèle" id="vehiculeModele" value={form.vehiculeModele} onChange={(v) => maj("vehiculeModele", v)} />
                    <Champ label="Immatriculation" id="immatriculation" value={form.immatriculation} onChange={(v) => maj("immatriculation", v)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="mission">Mission d&apos;expertise *</Label>
                    <Textarea id="mission" rows={3} value={form.mission} onChange={(e) => maj("mission", e.target.value)} placeholder="Expertise du véhicule ; problèmes constatés…" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="problemesConstates">Problèmes constatés</Label>
                      <Textarea id="problemesConstates" rows={4} value={form.problemesConstates} onChange={(e) => maj("problemesConstates", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="analyse">Analyse et commentaires</Label>
                      <Textarea id="analyse" rows={4} value={form.analyse} onChange={(e) => maj("analyse", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="recommandations">Recommandations</Label>
                    <Textarea id="recommandations" rows={3} value={form.recommandations} onChange={(e) => maj("recommandations", e.target.value)} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Champ label="Heures estimées" id="heuresEstimees" type="number" value={form.heuresEstimees} onChange={(v) => maj("heuresEstimees", v)} />
                    <div className="space-y-1.5">
                      <Label htmlFor="priorite">Priorité</Label>
                      <select id="priorite" className={selectClass} value={form.priorite} onChange={(e) => maj("priorite", e.target.value)}>
                        <option>Basse</option>
                        <option>Normale</option>
                        <option>Haute</option>
                        <option>Urgente</option>
                      </select>
                    </div>
                    <Champ label="Mécanicien" id="mecanicienNom" value={form.mecanicienNom} onChange={(v) => maj("mecanicienNom", v)} />
                  </div>
                  <div className="grid gap-4 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Signature du mécanicien</p>
                      <SignaturePad label={signatureMecanicien ? "Signature capturée" : "Faire signer le mécanicien"} onSign={setSignatureMecanicien} />
                      {signatureMecanicien ? <img src={signatureMecanicien} alt="Signature mécanicien" className="h-12 max-w-[180px] object-contain" /> : null}
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Signature du chef de garage</p>
                      <SignaturePad label={signatureChefGarage ? "Signature capturée" : "Faire signer le chef de garage"} onSign={setSignatureChefGarage} />
                      {signatureChefGarage ? <img src={signatureChefGarage} alt="Signature chef de garage" className="h-12 max-w-[180px] object-contain" /> : null}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    {expertise && <Button variant="ghost" onClick={() => setEditionExpertise(false)}>Annuler</Button>}
                    {peut("dossier.expertise") ? (
                      <Button onClick={soumettreExpertise} disabled={enCours}>
                        {enCours ? "Enregistrement…" : "Valider l'expertise et passer au devis"}
                      </Button>
                    ) : (
                      <p className="text-xs text-muted-foreground">Action non autorisée pour votre compte.</p>
                    )}                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          )}

          <DossierEtapes dossier={dossier} actions={actions} ongletActif={ongletActif as any} />
        </div>

        {/* Colonne documents */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Documents du dossier</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <DocumentLigne
                label="Fiche d'enregistrement"
                numero={fiche?.numero}
                href={fiche ? `/api/pdf/processus/fiche-enregistrement/${fiche.id}` : undefined}
              />
              <DocumentLigne
                label="Rapport d'expertise"
                numero={expertise?.numero}
                href={expertise ? `/api/pdf/processus/expertise/${expertise.id}` : undefined}
              />
              <DocumentLigne label="Devis" numero={dossier.devis?.numero} href={dossier.devis ? `/api/pdf/processus/devis/${dossier.devis.id}` : undefined} />
              <DocumentLigne label="Bon de commande" numero={dossier.bonsCommande?.[0]?.numero} href={dossier.bonsCommande?.[0] ? `/api/pdf/processus/bon-commande/${dossier.bonsCommande[0].id}` : undefined} />
              <DocumentLigne label="Proforma" numero={dossier.facture?.proformaNumero} href={dossier.facture?.proformaNumero ? `/api/pdf/processus/proforma/${dossier.facture.id}` : undefined} />
              <DocumentLigne label="Facture" numero={dossier.facture?.statut !== "PROFORMA" ? dossier.facture?.numeroFacture : undefined} href={dossier.facture && dossier.facture.statut !== "PROFORMA" ? `/api/pdf/processus/facture/${dossier.facture.id}` : undefined} />
              <DocumentLigne label="Bordereau de livraison" numero={dossier.bordereauLivraison?.numero} href={dossier.bordereauLivraison ? `/api/pdf/processus/bordereau-livraison/${dossier.bordereauLivraison.id}` : undefined} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Informations</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Info label="OR" valeur={dossier.numeroOR} />
              <Info label="Créé par" valeur={`${dossier.createdBy?.prenom ?? ""} ${dossier.createdBy?.nom ?? ""}`.trim() || "—"} />
              <Info label="Pannes déclarées" valeur={String(dossier.pannes?.length ?? 0)} />
              <Info label="Étape actuelle" valeur={ETAPES[etapeIndex]?.label} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Info({ label, valeur, className }: { label: string; valeur?: string | null; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-sm">{valeur || "—"}</p>
    </div>
  );
}

function Champ({ label, id, value, onChange, type = "text" }: { label: string; id: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function DocumentLigne({ label, numero, href }: { label: string; numero?: string | null; href?: string }) {
  const contenu = (
    <>
      <span className="flex items-center gap-2">
        {numero ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Circle className="h-3.5 w-3.5 text-muted-foreground/40" />}
        {label}
      </span>
      <span className="text-xs text-muted-foreground">{numero || "—"}</span>
    </>
  );
  if (href && numero) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted">
        {contenu}
      </a>
    );
  }
  return <div className="flex items-center justify-between rounded-md px-2 py-1.5">{contenu}</div>;
}
