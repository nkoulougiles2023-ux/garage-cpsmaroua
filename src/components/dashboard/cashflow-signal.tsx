"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  METHODES_PAIEMENT,
  TYPES_PAIEMENT,
  formatDateJourMois,
  formaterFcfa,
  formaterFcfaCompact,
} from "./dashboard-utils";

type PointCaisse = { label: string; value: number; count: number };
type PaiementRecent = {
  id: string;
  montant: number;
  type: string;
  methode: string;
  date: string;
  numeroOR: string;
  matricule: string;
};
type RepartitionMethode = { methode: string; montant: number; count: number };

function capitaliser(valeur: string): string {
  return valeur.charAt(0).toUpperCase() + valeur.slice(1);
}

export function CashflowSignal({
  data,
  revenusMois,
  revenusMoisPrecedent,
  revenusTotal,
  paiementsMoisCount,
  paiementsTotalCount,
  impayes,
  paiementsParMethode,
  paiementsRecents,
}: {
  data: PointCaisse[];
  revenusMois: number;
  revenusMoisPrecedent: number;
  revenusTotal: number;
  paiementsMoisCount: number;
  paiementsTotalCount: number;
  impayes: { montant: number; count: number };
  paiementsParMethode: RepartitionMethode[];
  paiementsRecents: PaiementRecent[];
}) {
  const [indexActif, setIndexActif] = useState<number | null>(null);
  const dernierIndex = Math.max(0, data.length - 1);
  const pointActif = data[Math.min(indexActif ?? dernierIndex, dernierIndex)] ?? {
    label: "—",
    value: 0,
    count: 0,
  };
  const dernierPoint = data[dernierIndex];
  const maxValeur = Math.max(...data.map((point) => point.value), 1);
  const pas = maxValeur > 1_000_000 ? 500_000 : maxValeur > 500_000 ? 100_000 : maxValeur > 50_000 ? 50_000 : 10_000;
  let maxAxe = Math.ceil(maxValeur / pas) * pas;
  if (maxAxe - maxValeur < pas * 0.12) maxAxe += pas;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(maxAxe * ratio));
  const hauteurBarre = (valeur: number) =>
    valeur <= 0 ? 0 : Math.max(4, Math.min(100, (valeur / maxAxe) * 100));

  const variation =
    revenusMoisPrecedent > 0
      ? ((revenusMois - revenusMoisPrecedent) / revenusMoisPrecedent) * 100
      : null;
  const pic = data.reduce(
    (meilleur, point) => (point.value > meilleur.value ? point : meilleur),
    data[0] ?? { label: "—", value: 0, count: 0 }
  );
  const repartition = paiementsParMethode.filter((item) => item.montant > 0);

  return (
    <Card className="cash-panel overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[17px] font-semibold tracking-tight">Signal caisse</h2>
              <span className="rounded-full border border-border/80 bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                7 derniers mois
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Encaissements réels enregistrés au garage, mois par mois.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/rapports" />}
            className="h-8 rounded-full px-3 text-[11px]"
          >
            Rapports
            <ArrowUpRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[2.35rem]">
                {formaterFcfa(revenusMois)}
              </span>
              {variation !== null ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                    variation >= 0
                      ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
                      : "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  {variation >= 0 ? (
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="h-3 w-3" aria-hidden="true" />
                  )}
                  {variation >= 0 ? "+" : ""}
                  {variation.toFixed(1).replace(".", ",")} %
                </span>
              ) : (
                <span className="rounded-full border border-border/75 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {revenusMois > 0 ? "Premier mois actif" : "Aucun encaissement"}
                </span>
              )}
            </div>
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              Encaissé en {capitaliser(dernierPoint?.label ?? "—")} · {paiementsMoisCount} paiement
              {paiementsMoisCount > 1 ? "s" : ""}
              {revenusMoisPrecedent > 0 ? (
                <> · {formaterFcfa(revenusMoisPrecedent)} le mois précédent</>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-3">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
                Cumul 7 mois
              </p>
              <p className="mt-1 text-[15px] font-semibold tabular-nums">
                {formaterFcfa(revenusTotal)}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                {paiementsTotalCount} paiement{paiementsTotalCount > 1 ? "s" : ""} · pic{" "}
                {capitaliser(pic.label)} {formaterFcfa(pic.value)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
                À encaisser
              </p>
              <p
                className={`mt-1 text-[15px] font-semibold tabular-nums ${
                  impayes.montant > 0 ? "text-amber-800 dark:text-amber-300" : ""
                }`}
              >
                {formaterFcfa(impayes.montant)}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                {impayes.count > 0
                  ? `${impayes.count} facture${impayes.count > 1 ? "s" : ""} en attente`
                  : "Aucune facture en attente"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="cash-readout mb-2" aria-live="polite">
            <span>Lecture</span>
            <span className="text-foreground">
              {capitaliser(pointActif.label)}
              {pointActif.count > 0
                ? ` · ${pointActif.count} paiement${pointActif.count > 1 ? "s" : ""}`
                : ""}
            </span>
            <strong>{formaterFcfa(pointActif.value)}</strong>
          </div>

          <div className="cash-screen">
            <div className="cash-plot">
              <div className="cash-yaxis" aria-hidden="true">
                {ticks.map((tick) => (
                  <span key={tick} style={{ bottom: `${(tick / maxAxe) * 100}%` }}>
                    {tick === 0 ? "0" : formaterFcfaCompact(tick)}
                  </span>
                ))}
              </div>
              <div className="cash-main">
                <div className="cash-grid" aria-hidden="true">
                  {ticks.map((tick) => (
                    <span key={tick} style={{ bottom: `${(tick / maxAxe) * 100}%` }} />
                  ))}
                </div>
                <div className="cash-columns" role="group" aria-label="Encaissements par mois">
                  {data.map((point, index) => {
                    const actif = (indexActif ?? dernierIndex) === index;
                    const courant = index === dernierIndex;
                    const zero = point.value <= 0;
                    return (
                      <button
                        key={`${point.label}-${index}`}
                        type="button"
                        className={`cash-col ${actif ? "is-active" : ""}`}
                        onMouseEnter={() => setIndexActif(index)}
                        onMouseLeave={() => setIndexActif(null)}
                        onFocus={() => setIndexActif(index)}
                        onBlur={() => setIndexActif(null)}
                        aria-label={`${capitaliser(point.label)} : ${formaterFcfa(point.value)}, ${
                          point.count
                        } paiement${point.count > 1 ? "s" : ""}`}
                      >
                        <span className="cash-bar-zone">
                          <span
                            className={`cash-bar ${courant ? "cash-bar--current" : ""} ${
                              zero ? "cash-bar--zero" : ""
                            }`}
                            style={{
                              height: `${hauteurBarre(point.value)}%`,
                              animationDelay: `${index * 65}ms`,
                            }}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="cash-month">{point.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="cash-legend mt-3 border-t border-border/60 pt-3">
              <span>
                <span className="cash-legend-dot" aria-hidden="true" />
                Mois précédents
              </span>
              <span>
                <span className="cash-legend-dot cash-legend-dot--amber" aria-hidden="true" />
                Mois en cours
              </span>
              {repartition.length > 0 ? (
                <span className="sm:ml-auto">
                  {repartition
                    .map(
                      (item) =>
                        `${METHODES_PAIEMENT[item.methode] ?? item.methode} ${
                          revenusMois > 0
                            ? Math.round((item.montant / Math.max(revenusMois, 1)) * 100)
                            : 0
                        } %`
                    )
                    .join(" · ")}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {paiementsRecents.length > 0 ? (
          <div className="mt-5 border-t border-border/60 pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[12px] font-semibold tracking-tight text-foreground">
                Derniers mouvements
              </h3>
              <Link
                href="/paiements"
                className="inline-flex items-center gap-1 text-[10.5px] font-medium text-primary hover:underline"
              >
                Tout voir
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-2 grid gap-1 sm:grid-cols-3">
              {paiementsRecents.map((paiement) => (
                <Link
                  key={paiement.id}
                  href="/paiements"
                  className="cash-ledger-item group"
                  aria-label={`${paiement.numeroOR} : ${formaterFcfa(paiement.montant)} par ${
                    METHODES_PAIEMENT[paiement.methode] ?? paiement.methode
                  }`}
                >
                  <span className="cash-ledger-icon" aria-hidden="true">
                    <Wallet className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[11.5px] font-semibold">
                        {paiement.numeroOR}
                      </span>
                      <span className="flex-none text-[11px] font-semibold tabular-nums text-foreground">
                        +{formaterFcfa(paiement.montant)}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                      {TYPES_PAIEMENT[paiement.type] ?? paiement.type} ·{" "}
                      {METHODES_PAIEMENT[paiement.methode] ?? paiement.methode} ·{" "}
                      {formatDateJourMois(paiement.date)} {paiement.matricule}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex items-center gap-2 border-t border-border/60 pt-4 text-[11.5px] text-muted-foreground">
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            Aucun paiement enregistré pour le moment.
          </div>
        )}
      </div>
    </Card>
  );
}
