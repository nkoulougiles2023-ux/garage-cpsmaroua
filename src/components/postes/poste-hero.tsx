"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";

export type PosteHeroAction = {
  label: string;
  href: string;
  primary?: boolean;
  quiet?: boolean;
};

export function PosteHero({
  eyebrow,
  title,
  subtitle,
  dateLabel,
  stats,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  stats: { label: string; value: string | number }[];
  actions: PosteHeroAction[];
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [heure, setHeure] = useState("--:--:--");
  const [synchronise, setSynchronise] = useState<string | null>(null);

  useEffect(() => {
    const formater = () =>
      new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Africa/Douala",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
    const minuterie = window.setInterval(() => setHeure(formater()), 1000);
    return () => window.clearInterval(minuterie);
  }, []);

  function actualiser() {
    demarrer(() => {
      router.refresh();
      const maintenant = new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Africa/Douala",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
      setSynchronise(maintenant);
    });
  }

  return (
    <header className="poste-hero">
      <div className="poste-hero__content">
        <div className="poste-hero__top">
          <div>
            <p className="poste-eyebrow">
              <span className="live-dot" aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="poste-title">{title}</h1>
            <p className="poste-sub">{subtitle}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="poste-clock">
              Maroua · {heure}
              <span aria-hidden="true"> · </span>
              {dateLabel}
            </p>
            <button
              type="button"
              onClick={actualiser}
              disabled={enCours}
              className="poste-action poste-action--quiet disabled:opacity-60"
              aria-label="Actualiser les données du poste"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${enCours ? "animate-spin" : ""}`} />
              {enCours ? "Actualisation…" : "Actualiser"}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="poste-hero__stats" role="group" aria-label="Repères du poste">
            {stats.map((stat) => (
              <div key={stat.label} className="poste-stat">
                <span className="poste-stat__value block">{stat.value}</span>
                <span className="poste-stat__label block">{stat.label}</span>
              </div>
            ))}
          </div>
          <div className="poste-hero__actions">
            {actions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`poste-action ${action.primary ? "poste-action--primary" : ""} ${action.quiet ? "poste-action--quiet" : ""}`}
              >
                {action.primary && <Plus className="h-4 w-4" aria-hidden="true" />}
                {action.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
        {synchronise && (
          <p className="mt-3 text-[11px] text-[#b3c9b9]" role="status">
            Données actualisées à {synchronise}.
          </p>
        )}
      </div>
    </header>
  );
}
