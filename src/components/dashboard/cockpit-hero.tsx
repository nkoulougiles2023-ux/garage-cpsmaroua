"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  GitBranch,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  ETAPES_FLUX,
  METHODES_PAIEMENT,
  formatDateCourte,
  formatDateJourMois,
  formatHeure,
  formaterFcfa,
} from "./dashboard-utils";

type EtapeActive = { etape: string; count: number };

export type DernierPaiement = {
  montant: number;
  numeroOR: string;
  methode: string;
  date: string;
};

export type ProchaineEcheance = {
  numeroFacture: string;
  montantRestant: number;
  dateEcheance: string | null;
  numeroOR: string;
};

function HorlogeLive() {
  const [heure, setHeure] = useState<string | null>(null);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Africa/Douala",
    });
    const tick = () => setHeure(formatter.format(new Date()));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span className="font-mono text-[11px] tabular-nums text-[#bcd4c3]" aria-label="Heure à Maroua">
      <span className="hidden text-[#7f9c88] sm:inline">Maroua · </span>
      {heure ?? "--:--:--"}
    </span>
  );
}

export function CockpitHero({
  nomAffiche,
  dateDuJour,
  ordresActifs,
  ordresEnCours,
  ordresEnAttente,
  etapes,
  dernierPaiement,
  prochaineEcheance,
}: {
  nomAffiche: string;
  dateDuJour: string;
  ordresActifs: number;
  ordresEnCours: number;
  ordresEnAttente: number;
  etapes: EtapeActive[];
  dernierPaiement: DernierPaiement | null;
  prochaineEcheance: ProchaineEcheance | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [derniereSynchro, setDerniereSynchro] = useState<string | null>(null);

  // Rafraîchissement silencieux des données toutes les 60 secondes,
  // uniquement quand l'onglet est visible.
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        startTransition(() => {
          router.refresh();
          setDerniereSynchro(
            new Intl.DateTimeFormat("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Africa/Douala",
            }).format(new Date())
          );
        });
      }
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [router]);

  const actualiser = () => {
    startTransition(() => {
      router.refresh();
      setDerniereSynchro(
        new Intl.DateTimeFormat("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Douala",
        }).format(new Date())
      );
    });
  };

  const compteParEtape = new Map(etapes.map((item) => [item.etape, item.count]));
  const pluriel = (n: number) => (n > 1 ? "s" : "");

  return (
    <section className="cockpit" aria-labelledby="cockpit-titre">
      <div className="cockpit-scan" aria-hidden="true" />
      <div className="cockpit-content px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="hud-chip">
              <span className="live-dot" aria-hidden="true" />
              Atelier en direct
            </span>
            <HorlogeLive />
            <span className="hidden text-[11px] text-[#789483] lg:inline">
              {derniereSynchro ? `Synchronisé à ${derniereSynchro}` : "Synchronisation auto · 60 s"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-[#8ea99a] md:inline">{dateDuJour}</span>
            <button
              type="button"
              onClick={actualiser}
              className="cockpit-icon-btn"
              aria-label="Actualiser les données du tableau de bord"
              disabled={isPending}
            >
              <RefreshCw className={`h-3 w-3 ${isPending ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>Actualiser</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.82fr)] lg:items-end">
          <div>
            <h1 id="cockpit-titre" className="cockpit-h1">
              Bonjour, {nomAffiche}.
            </h1>
            <p className="cockpit-sub mt-4 max-w-[54ch]">
              {ordresActifs > 0 ? (
                <>
                  L&apos;atelier suit{" "}
                  <strong className="font-semibold text-[#f2f8f2]">
                    {ordresActifs} dossier{pluriel(ordresActifs)} en mouvement
                  </strong>{" "}
                  — {ordresEnCours} en cours et {ordresEnAttente} en attente de prise en charge.
                </>
              ) : (
                <>L&apos;atelier est libre pour le moment. Préparez la prochaine réception.</>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/dossiers/nouveau" className="cockpit-cta-primary">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nouvelle fiche
              </Link>
              <Link href="/dossiers" className="cockpit-cta-ghost">
                Ouvrir les dossiers
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {dernierPaiement ? (
              <Link href="/paiements" className="cockpit-mini group">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-[#cde6d5]/15 bg-white/[0.05] text-[#b9e1c6]">
                    <Banknote className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="cockpit-mini-label">Dernier encaissement</span>
                    <span className="cockpit-mini-value">
                      +{formaterFcfa(dernierPaiement.montant)}
                    </span>
                    <span className="cockpit-mini-meta block truncate">
                      {dernierPaiement.numeroOR} ·{" "}
                      {METHODES_PAIEMENT[dernierPaiement.methode] ?? dernierPaiement.methode} ·{" "}
                      {formatDateJourMois(dernierPaiement.date)} {formatHeure(dernierPaiement.date)}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 flex-none text-[#8aa693] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#f5d58d]"
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <div className="cockpit-mini">
                <span>
                  <span className="cockpit-mini-label">Dernier encaissement</span>
                  <span className="cockpit-mini-value">Aucun paiement</span>
                  <span className="cockpit-mini-meta">Les paiements apparaîtront ici.</span>
                </span>
              </div>
            )}

            {prochaineEcheance ? (
              <Link href="/factures" className="cockpit-mini group">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-[#f5c768]/20 bg-[#f5c768]/10 text-[#f5d58d]">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="cockpit-mini-label">Prochaine échéance</span>
                    <span className="cockpit-mini-value">
                      {formaterFcfa(prochaineEcheance.montantRestant)}
                    </span>
                    <span className="cockpit-mini-meta block truncate">
                      {prochaineEcheance.numeroFacture} ·{" "}
                      {formatDateCourte(prochaineEcheance.dateEcheance)} ·{" "}
                      {prochaineEcheance.numeroOR}
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 flex-none text-[#8aa693] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#f5d58d]"
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <div className="cockpit-mini">
                <span className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-[#cde6d5]/15 bg-white/[0.05] text-[#b9e1c6]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="cockpit-mini-label">Prochaine échéance</span>
                    <span className="cockpit-mini-value">Aucune en attente</span>
                    <span className="cockpit-mini-meta">Les factures sont à jour.</span>
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="cockpit-divider mt-7" />

        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#c8ddcd]">
              <GitBranch className="h-3.5 w-3.5 text-[#8fb49b]" aria-hidden="true" />
              Flux de l&apos;atelier
              <span className="text-[#738e7c]">· de l&apos;enregistrement à la clôture</span>
            </div>
            <span className="text-[10px] text-[#789483]">
              {ordresActifs} dossier{pluriel(ordresActifs)} actif{pluriel(ordresActifs)}
            </span>
          </div>

          <div className="stage-scroll mt-3 overflow-x-auto pb-1">
            <ol className="stage-rail" aria-label="Répartition des dossiers actifs par étape">
              {ETAPES_FLUX.map((etape, index) => {
                const count = compteParEtape.get(etape.cle) ?? 0;
                return (
                  <li
                    key={etape.cle}
                    className={`stage-item ${count > 0 ? "is-active" : ""}`}
                  >
                    <span className="stage-node" aria-hidden="true">
                      {count}
                    </span>
                    <span className="stage-label">
                      {etape.court}
                      <span className="sr-only">
                        {" "}
                        : {count} dossier{count > 1 ? "s" : ""} actif{count > 1 ? "s" : ""}
                      </span>
                    </span>
                    <span className="sr-only">Étape {index + 1} sur 9</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
