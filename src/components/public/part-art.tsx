import type { ReactNode } from "react";

type ArtProps = { className?: string };

/** Normalise une catégorie libre du magasin vers une famille de dessin. */
function famille(categorie: string | null | undefined): string {
  const c = (categorie ?? "").toLowerCase();
  if (/filtr/.test(c)) return "filtration";
  if (/frein/.test(c)) return "freinage";
  if (/suspens|amorti|ressort/.test(c)) return "suspension";
  if (/moteur|mecaniq|mécan/.test(c)) return "moteur";
  if (/electric|électri|batterie|allumage|démarreur|alternateur/.test(c)) return "electricite";
  if (/transmission|embrayage|boite|boîte|courroie|cardan|differentiel/.test(c)) return "transmission";
  if (/pneu|roue|jante/.test(c)) return "pneumatique";
  if (/lubrif|huile|graisse|liquide|antigel/.test(c)) return "lubrifiants";
  if (/carross|phare|optique|retro|rétro|pare|parchoc|pare-choc/.test(c)) return "carrosserie";
  return "divers";
}

function Filtration() {
  return (
    <>
      <rect x="18" y="12" width="28" height="7" rx="1.5" />
      <path d="M20 19v25c0 5.5 5.4 9 12 9s12-3.5 12-9V19" />
      <path d="M20 25h24M20 31h24M20 37h24M20 43h24" opacity=".55" />
      <circle cx="32" cy="15.5" r="2.2" />
      <path d="M27 22v20M32 22v20M37 22v20" opacity=".35" />
    </>
  );
}

function Freinage() {
  return (
    <>
      <circle cx="30" cy="34" r="21" />
      <circle cx="30" cy="34" r="8" />
      <circle cx="30" cy="34" r="2" className="fill-signal" />
      <circle cx="30" cy="20" r="2.6" />
      <circle cx="39.5" cy="27.5" r="2.6" />
      <circle cx="39.5" cy="40.5" r="2.6" />
      <circle cx="30" cy="48" r="2.6" />
      <circle cx="20.5" cy="40.5" r="2.6" />
      <circle cx="20.5" cy="27.5" r="2.6" />
      <path d="M47 25h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" />
      <path d="M47 29h4M47 34h4M47 39h4" opacity=".5" />
    </>
  );
}

function Suspension() {
  return (
    <>
      <path d="M22 10h20M22 54h20" />
      <path d="M27 10v6" />
      <path d="M37 10v6" />
      <path d="M25 16c14 0 0 5 14 5s-14 5 0 5 0 5 14 5-14 5 0 5 0 5 14 5" />
      <path d="M27 46v8M37 46v8" />
      <rect x="24" y="26" width="16" height="10" rx="2" className="fill-signal" />
    </>
  );
}

function Moteur() {
  return (
    <>
      <path d="M12 26h7v-6h10v6h6l6-7h5v22h-5l-6 7h-6v5H19v-5h-7z" />
      <circle cx="24" cy="32" r="5" />
      <path d="M24 27v10M19 32h10" opacity=".45" />
      <path d="M41 24v16M45 26v12" />
      <rect x="12" y="44" width="10" height="4" className="fill-signal" />
    </>
  );
}

function Electricite() {
  return (
    <>
      <rect x="12" y="22" width="40" height="30" rx="2" />
      <path d="M20 22V16h6v6M38 22V16h6v6" />
      <path d="M20 17h6M38 17h6" opacity=".6" />
      <path d="M20 32h5M22.5 29.5v5" opacity=".7" />
      <path d="M39 29.5h5" opacity=".7" />
      <path d="M30 26l-6 12h5l-2 8 8-13h-5z" className="fill-signal" />
    </>
  );
}

function Transmission() {
  return (
    <>
      <path d="M24 10h4l1 5a19 19 0 0 1 4 1.6l3.5-3.5 3 3-3.5 3.5A19 19 0 0 1 38 24l5 1v4l-5 1a19 19 0 0 1-1.6 4.4l3.5 3.5-3 3-3.5-3.5A19 19 0 0 1 29 39l-1 5h-4l-1-5a19 19 0 0 1-4.4-1.6L15 41l-3-3 3.5-3.5A19 19 0 0 1 14 30l-5-1v-4l5-1a19 19 0 0 1 1.6-4.4L12 16l3-3 3.5 3.5A19 19 0 0 1 23 15z" />
      <circle cx="26" cy="25" r="6" />
      <circle cx="26" cy="25" r="2" className="fill-signal" />
      <path d="M42 32h10M46 38h8M44 44h10" opacity=".5" />
    </>
  );
}

function Pneumatique() {
  return (
    <>
      <circle cx="32" cy="32" r="23" />
      <circle cx="32" cy="32" r="12" />
      <circle cx="32" cy="32" r="4.5" className="fill-signal" />
      <path d="M32 9v8M32 47v8M9 32h8M47 32h8M15.7 15.7l5.7 5.7M42.6 42.6l5.7 5.7M48.3 15.7l-5.7 5.7M21.4 42.6l-5.7 5.7" opacity=".55" />
      <path d="M23 23c5-5 13-5 18 0" opacity=".35" />
    </>
  );
}

function Lubrifiants() {
  return (
    <>
      <path d="M18 16h18v8l6 4v26H18z" />
      <path d="M18 16l-4 3v8l4 3" />
      <path d="M24 24v30M30 24v30" opacity=".4" />
      <path d="M42 18h6v8M36 12h8" />
      <path d="M52 38c0 3.3-2.2 5.5-5 5.5S42 41.3 42 38c0-2.4 3-6.5 5-9 2 2.5 5 6.6 5 9z" className="fill-signal" />
    </>
  );
}

function Carrosserie() {
  return (
    <>
      <path d="M10 26h26c6 0 9 3 13 7l5 5v10H10z" />
      <path d="M10 34h30" opacity=".4" />
      <circle cx="24" cy="38" r="9" />
      <circle cx="24" cy="38" r="4" className="fill-signal" />
      <path d="M40 30l4 2M42 26l5 3M39 22l4 3" opacity=".55" />
      <path d="M14 26v12" opacity=".35" />
    </>
  );
}

function Divers() {
  return (
    <>
      <path d="M14 50a6 6 0 0 0 8.5 0l17-17-8.5-8.5-17 17A6 6 0 0 0 14 50z" />
      <path d="M31 25l8.5 8.5" />
      <path d="M39.5 33.5l6-6 3-8.5-6-6-8.5 3-6 6" />
      <circle cx="42" cy="20" r="3" className="fill-signal" />
    </>
  );
}

const DESSINS: Record<string, () => ReactNode> = {
  filtration: Filtration,
  freinage: Freinage,
  suspension: Suspension,
  moteur: Moteur,
  electricite: Electricite,
  transmission: Transmission,
  pneumatique: Pneumatique,
  lubrifiants: Lubrifiants,
  carrosserie: Carrosserie,
  divers: Divers,
};

/**
 * Illustration au trait d'une pièce, dans la technique du monde public
 * (schéma d'atelier : trait fin, un aplat jaune signal).
 */
export function PartArt({
  categorie,
  className,
  ariaLabel,
}: ArtProps & { categorie?: string | null; ariaLabel?: string }) {
  const Dessin = DESSINS[famille(categorie)] ?? DESSINS.divers;
  return (
    <span className={`part-art ${className ?? ""}`} aria-hidden={ariaLabel ? undefined : true} role={ariaLabel ? "img" : undefined} aria-label={ariaLabel}>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <Dessin />
      </svg>
    </span>
  );
}

/** Variante compacte pour le panier. */
export function PartArtMini({ categorie }: { categorie?: string | null }) {
  const Dessin = DESSINS[famille(categorie)] ?? DESSINS.divers;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <Dessin />
    </svg>
  );
}
