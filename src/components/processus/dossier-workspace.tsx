"use client";

import { useEffect, useRef, useState, useTransition } from "react";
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
import { DossierEtapes } from "./dossier-etapes";
import { ExpertisePanel } from "./expertise-panel";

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
  { cle: "fiche", label: "Fiche d'enregistrement", numero: "01" },
  { cle: "expertise", label: "Expertise & diagnostic", numero: "02" },
  { cle: "devis", label: "Devis", numero: "04" },
  { cle: "bc", label: "Bon de commande", numero: "05" },
  { cle: "proforma", label: "Proforma", numero: "06" },
  { cle: "travaux", label: "Travaux / facture", numero: "07" },
  { cle: "livraison", label: "Livraison", numero: "08" },
] as const;

export function DossierWorkspace({
  dossier,
  actions,
  ongletInitial,
}: {
  dossier: any;
  actions?: Record<string, boolean>;
  ongletInitial?: string;
}) {
  const peut = (cle: string) => actions?.[cle] !== false;
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const ongletParEtape =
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
  const ongletDepart = ONGLETS.some((o) => o.cle === ongletInitial)
    ? (ongletInitial as string)
    : ongletParEtape;
  const [ongletActif, setOngletActif] = useState<string>(ongletDepart);
  const etapeIndex = Math.max(0, ETAPES.findIndex((e) => e.cle === dossier.etape));
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [dotLeft, setDotLeft] = useState<number | null>(null);
  const fiche = dossier.ficheEnregistrement;
  const expertise = dossier.ficheExpertise;
  const client = dossier.vehicle?.client;

  // Le point glissant est mesuré sur l'onglet actif : les libellés ont des
  // largeurs différentes, un simple calcul en % dériverait.
  useEffect(() => {
    const positionner = () => {
      const onglet = tabRefs.current[ongletActif];
      const rail = tabsRef.current;
      if (!onglet || !rail) return;
      const r = onglet.getBoundingClientRect();
      const rr = rail.getBoundingClientRect();
      setDotLeft(r.left - rr.left + r.width / 2);
    };
    positionner();
    const observer = new ResizeObserver(positionner);
    if (tabsRef.current) observer.observe(tabsRef.current);
    window.addEventListener("resize", positionner);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", positionner);
    };
  }, [ongletActif]);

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
          <Badge variant="outline" className="floating-pill text-sm">{ETAPES[etapeIndex]?.label ?? "Enregistrement"}</Badge>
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
                    } ${actuelle ? "step-active-glow" : ""}`}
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
      <div className="dossier-tabrail overflow-x-auto">
        <div
          className="dossier-tabs"
          ref={tabsRef}
        >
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
                className={`dossier-tab ${actif ? "dossier-tab--active" : ""}`}
                aria-current={actif ? "step" : undefined}
                ref={(el) => { tabRefs.current[onglet.cle] = el; }}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold ${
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
          <span
            className="tab-sliding-dot"
            aria-hidden="true"
            style={{ left: dotLeft != null ? `${dotLeft}px` : undefined, opacity: dotLeft != null ? 1 : 0 }}
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <div className="space-y-6">
          {/* Étape 1 — Enregistrement */}
          {ongletActif === "fiche" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-base">Fiche 01 · Fiche d&apos;enregistrement</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Créée le {new Date(fiche?.dateEntree ?? dossier.dateEntree).toLocaleDateString("fr-FR")}</p>
              </div>
              <div className="flex gap-2">
                {peut("dossier.fiche") && (
                  <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/dossiers/${dossier.id}/fiche`} />}>
                    {fiche ? "Modifier la fiche" : "Établir la fiche 01"}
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
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    Ce dossier n&apos;a pas encore de fiche de contrôle d&apos;entrée (fiche 01).
                    Établissez-la pour compléter l&apos;identité du client, l&apos;état du véhicule et les pannes déclarées.
                  </p>
                  {peut("dossier.fiche") && (
                    <Button size="sm" nativeButton={false} render={<Link href={`/dossiers/${dossier.id}/fiche`} />}>
                      Établir la fiche 01
                    </Button>
                  )}
                </div>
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
                    Signatures réceptionniste et chauffeur apposées manuellement sur la fiche imprimée.
                    Responsable garage : {fiche.responsableGarageNom || "—"}.
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          )}

          {/* Étape 2 — Rapport d'expertise + fiche de diagnostic atelier */}
          {ongletActif === "expertise" && (
            <ExpertisePanel dossier={dossier} actions={actions} />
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
              <DocumentLigne
                label="Fiche de diagnostic atelier"
                numero={expertise ? `${expertise.numero}-D` : undefined}
                href={expertise ? `/api/pdf/processus/diagnostic/${expertise.id}` : undefined}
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
