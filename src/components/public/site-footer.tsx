import Link from "next/link";
import { GARAGE, PILIERS_ENSEIGNE } from "@/lib/boutique/config";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" className="wordmark" aria-label="Garages CPS Maroua — accueil">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/cps-logo-round.webp"
                alt=""
                className="wordmark-logo"
                width={46}
                height={46}
              />
              <span className="wordmark-text">
                <span className="wordmark-name">{GARAGE.nom}</span>
                <span className="wordmark-sub">{GARAGE.raisonSociale}</span>
              </span>
            </Link>
            <p className="footer-note">
              {PILIERS_ENSEIGNE.join(" · ")}.
              <br />
              {GARAGE.adresseLigne1}, {GARAGE.adresseLigne2}.
            </p>
          </div>

          <nav className="footer-col" aria-label="Boutique et atelier">
            <span className="label">Le site</span>
            <Link href="/#prestations">Prestations</Link>
            <Link href="/#circuit">Le dossier véhicule</Link>
            <Link href="/boutique">Boutique pièces</Link>
            <Link href="/#direction">La cheffe du garage</Link>
            <Link href="/#maison">Maison mère</Link>
            <Link href="/#contact">Contact & itinéraire</Link>
          </nav>

          <div className="footer-col">
            <span className="label">Atelier</span>
            <a href={GARAGE.telRendezVousHref} className="num">
              Rendez-vous : {GARAGE.telephoneRendezVous}
            </a>
            <span className="label-sm" style={{ opacity: 0.72 }}>
              {GARAGE.rendezVousNom} — {GARAGE.rendezVousRole}
            </span>
            <a href={GARAGE.telHref} className="num">
              Atelier : {GARAGE.telephonePrincipal}
            </a>
            <a href={GARAGE.telSecondaireHref} className="num">{GARAGE.telephoneSecondaire}</a>
            <a href={GARAGE.mailto}>{GARAGE.email}</a>
            <a href={GARAGE.whatsappRendezVous} target="_blank" rel="noopener noreferrer">
              WhatsApp atelier
            </a>
            <Link href="/connexion">Espace personnel</Link>
            <a href={GARAGE.telDirectionHref} className="num" style={{ opacity: 0.75 }}>
              Direction : {GARAGE.telephoneDirection}
            </a>
          </div>
        </div>

        <div className="footer-legal">
          <span>
            {GARAGE.mentions.rccm} · N° contribuable {GARAGE.mentions.contribuable}
          </span>
          <span>{GARAGE.mentions.decision}</span>
          <span>{GARAGE.mentions.arrete}</span>
          <span>© {new Date().getFullYear()} {GARAGE.raisonSociale}</span>
        </div>
      </div>
    </footer>
  );
}
