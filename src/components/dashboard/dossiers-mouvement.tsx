import Link from "next/link";
import { ArrowRight, CarFront, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ETAPES_FLUX,
  STATUTS_OR,
  formatDateJourMois,
  indexEtape,
} from "./dashboard-utils";

type DossierActif = {
  id: string;
  numeroOR: string;
  etape: string;
  statut: string;
  createdAt: string;
  updatedAt: string;
  vehicule: string;
  matricule: string;
  client: string;
};

export function DossiersMouvement({
  dossiers,
  totalActifs,
}: {
  dossiers: DossierActif[];
  totalActifs: number;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[17px] font-semibold tracking-tight">Dossiers en mouvement</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.07] px-2 py-0.5 text-[10px] font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                {totalActifs} actif{totalActifs > 1 ? "s" : ""}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              La progression de chaque véhicule dans le processus atelier.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/dossiers" />}
            className="h-8 rounded-full px-3 text-[11px]"
          >
            Tous les dossiers
            <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        {dossiers.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 px-4 py-10 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary">
              <CarFront className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold">Aucun dossier en mouvement</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              L’atelier est à jour. Une nouvelle réception ouvrira le prochain dossier.
            </p>
            <Button
              nativeButton={false}
              size="sm"
              className="mt-4"
              render={<Link href="/dossiers/nouveau" />}
            >
              <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Nouvelle fiche
            </Button>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-border/55">
            {dossiers.map((dossier) => {
              const etapeIndex = indexEtape(dossier.etape);
              const etape = ETAPES_FLUX[etapeIndex] ?? ETAPES_FLUX[0];
              const statut = STATUTS_OR[dossier.statut] ?? STATUTS_OR.EN_ATTENTE;

              return (
                <Link
                  key={dossier.id}
                  href={`/ordres/${dossier.id}`}
                  className="motion-row group px-2 py-3.5 first:pt-2 last:pb-1"
                  aria-label={`${dossier.numeroOR}, ${dossier.vehicule}, ${dossier.client}. Étape ${etapeIndex + 1} sur 9 : ${etape.label}. Statut ${statut.label}.`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-[10px] border border-border/80 bg-muted/40 text-muted-foreground">
                        <CarFront className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-mono text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground">
                            {dossier.numeroOR}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9.5px] font-semibold ${statut.chip}`}
                          >
                            <span className={`h-1 w-1 rounded-full ${statut.dot}`} aria-hidden="true" />
                            {statut.label}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[13px] font-semibold leading-tight text-foreground">
                          {dossier.vehicule || "Véhicule sans modèle"}
                          <span className="ml-2 inline-flex translate-y-[-1px] items-center rounded-[5px] border border-border/80 bg-muted/45 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.06em] text-muted-foreground">
                            {dossier.matricule}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {dossier.client || "Client non renseigné"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
                      <span className="workflow-stage-chip">
                        <span className="text-muted-foreground">Étape {etapeIndex + 1}/9</span>
                        <span className="h-2.5 w-px bg-border" aria-hidden="true" />
                        <strong>{etape.label}</strong>
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        MAJ {formatDateJourMois(dossier.updatedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 pl-11">
                    <div
                      className="motion-track flex-1"
                      role="img"
                      aria-label={`Avancement : ${etapeIndex + 1} étapes sur 9 validées — ${etape.label}`}
                    >
                      {ETAPES_FLUX.map((item, index) => (
                        <span
                          key={item.cle}
                          className={`motion-seg ${
                            index < etapeIndex ? "is-done" : index === etapeIndex ? "is-current" : ""
                          }`}
                        />
                      ))}
                    </div>
                    <span className="hidden w-16 shrink-0 text-right font-mono text-[9.5px] tabular-nums text-muted-foreground sm:block">
                      {String(etapeIndex + 1).padStart(2, "0")} / 09
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 flex-none text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
