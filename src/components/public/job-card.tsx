import { GARAGE } from "@/lib/boutique/config";
import { fcfa } from "@/lib/boutique/format";

/**
 * Spécimen de fiche d'atelier affiché dans le héros.
 * Données fictives, marquées SPÉCIMEN : aucune commande réelle n'est montrée.
 */
export function JobCard() {
  return (
    <div className="job-card" aria-label="Exemple de fiche d'intervention de l'atelier">
      <span className="job-specimen">Spécimen</span>

      <div className="job-head">
        <div>
          <p className="job-brand">{GARAGE.nom}</p>
          <p className="job-type">Ordre de réparation</p>
        </div>
        <div className="job-number">
          N° <b>OR-2026-0142</b>
          28.11.2026
        </div>
      </div>

      <div className="job-vehicle">
        <span className="veh-name">Toyota Hilux</span>
        <span className="job-number">DIESEL</span>
        <span className="veh-sub">
          <span>LT 452 AB</span>
          <span>128 400 km</span>
          <span>Poids léger</span>
        </span>
      </div>

      <div className="job-block">
        <span className="label-sm">Pannes signalées</span>
        <div className="job-line">
          <span>Freinage avant — plaquettes usées</span>
          <span className="job-qty">AV</span>
        </div>
        <div className="job-line">
          <span>Circuit de charge — alternateur</span>
          <span className="job-qty">ÉLEC</span>
        </div>
      </div>

      <div className="job-block">
        <span className="label-sm">Pièces prélevées au magasin</span>
        <div className="job-line">
          <span>Plaquettes AV × 1</span>
          <span className="num">{fcfa(18_500)}</span>
        </div>
        <div className="job-line">
          <span>Alternateur × 1</span>
          <span className="num">{fcfa(78_000)}</span>
        </div>
        <div className="job-line">
          <span>Main-d&apos;œuvre — 4 h</span>
          <span className="num">{fcfa(4 * GARAGE.tauxHoraire)}</span>
        </div>
      </div>

      <div className="job-total">
        <span className="total-label">Total facture</span>
        <span className="total-value num">{fcfa(136_500)}</span>
      </div>

      <div className="job-stamp">
        <span className="stamp-mark">Atelier CPS · Maroua</span>
      </div>
    </div>
  );
}
