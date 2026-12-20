import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export type FicheStat = {
  label: string;
  value: string | number;
  ton?: "neutre" | "attention" | "ok";
};

export type FicheLien = {
  label: string;
  href: string;
  primaire?: boolean;
  pdf?: boolean;
};

export type FicheRecent = {
  libelle: string;
  meta?: string;
  href?: string;
  pdf?: string;
};

export function FicheLigne({
  numero,
  titre,
  description,
  stats,
  actions = [],
  recents = [],
  attention = false,
}: {
  numero: string;
  titre: string;
  description: string;
  stats: FicheStat[];
  actions?: FicheLien[];
  recents?: FicheRecent[];
  attention?: boolean;
}) {
  return (
    <article className="fiche-ligne" data-attention={attention ? "true" : "false"}>
      <div className="fiche-num" aria-hidden="true">
        {numero}
      </div>
      <div className="fiche-body">
        <div className="fiche-head">
          <h3 className="fiche-title">
            <span className="sr-only">Fiche {numero} — </span>
            {titre}
          </h3>
        </div>
        <p className="fiche-desc">{description}</p>
        <div className="fiche-stats">
          {stats.map((stat) => (
            <span
              key={stat.label}
              className={`fiche-stat ${stat.ton === "attention" ? "fiche-stat--attention" : stat.ton === "ok" ? "fiche-stat--ok" : ""}`}
            >
              <b>{stat.value}</b> {stat.label}
            </span>
          ))}
        </div>
        {recents.length > 0 && (
          <div className="fiche-recent">
            {recents.map((recent, index) => (
              <span key={`${recent.libelle}-${index}`}>
                {recent.href ? (
                  <Link href={recent.href}>{recent.libelle}</Link>
                ) : (
                  recent.libelle
                )}
                {recent.meta ? ` · ${recent.meta}` : ""}
                {recent.pdf ? (
                  <>
                    {" · "}
                    <a href={recent.pdf} target="_blank" rel="noreferrer">
                      PDF
                    </a>
                  </>
                ) : null}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="fiche-actions">
        {actions.map((action) => {
          const contenu = (
            <>
              {action.pdf && <FileText className="h-3.5 w-3.5" aria-hidden="true" />}
              {action.label}
              {!action.pdf && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            </>
          );
          return action.pdf ? (
            <Button
              key={action.label}
              variant={action.primaire ? "default" : "outline"}
              size="sm"
              nativeButton={false}
              render={<a href={action.href} target="_blank" rel="noreferrer" />}
            >
              {contenu}
            </Button>
          ) : (
            <Button
              key={action.label}
              variant={action.primaire ? "default" : "outline"}
              size="sm"
              nativeButton={false}
              render={<Link href={action.href} />}
            >
              {contenu}
            </Button>
          );
        })}
      </div>
    </article>
  );
}
