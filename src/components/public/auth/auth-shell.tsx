import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Gabarit commun aux pages d'accès : colonne de contexte + carte de formulaire.
 */
export function AuthShell({
  titre,
  children,
  titreCarte,
  mentionCarte,
  faits,
  retour = "/",
  retourLabel = "Retour au site",
}: {
  titre: React.ReactNode;
  children: React.ReactNode;
  titreCarte: string;
  mentionCarte?: string;
  faits?: { cle: string; valeur: string }[];
  retour?: string;
  retourLabel?: string;
}) {
  return (
    <section className="auth-section">
      <div className="wrap auth-grid">
        <div className="auth-copy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cps-logo-round.webp"
            alt="Centre Polytechnique du Sahel — Garages CPS Maroua"
            className="auth-emblem"
            width={80}
            height={80}
          />
          <h1 className="display auth-h1">{titre}</h1>
          <p>
            L&apos;espace personnel des Garages CPS Maroua : suivi des réparations,
            factures et historique véhicule pour les clients ; réception, magasin,
            contrôle et facturation pour le personnel de l&apos;atelier.
          </p>

          {faits && faits.length > 0 && (
            <ul className="auth-facts">
              {faits.map((fait) => (
                <li key={fait.cle}>
                  <b>{fait.cle}</b>
                  <span>{fait.valeur}</span>
                </li>
              ))}
            </ul>
          )}

          <Link href={retour} className="auth-back">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            {retourLabel}
          </Link>
        </div>

        <div className="auth-card">
          <div className="auth-card-head">
            <h2 className="h3">{titreCarte}</h2>
            <span className="stamp-mark" aria-hidden="true">
              Atelier CPS
            </span>
          </div>
          {mentionCarte && <p className="auth-note">{mentionCarte}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
