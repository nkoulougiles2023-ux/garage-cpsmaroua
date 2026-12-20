export const ETAPES_FLUX = [
  { cle: "ENREGISTREMENT", label: "Enregistrement", court: "Enreg." },
  { cle: "EXPERTISE", label: "Expertise", court: "Expertise" },
  { cle: "DEVIS", label: "Devis", court: "Devis" },
  { cle: "BON_COMMANDE", label: "Bon de commande", court: "Bon de commande" },
  { cle: "PROFORMA", label: "Proforma", court: "Proforma" },
  { cle: "TRAVAUX", label: "Travaux", court: "Travaux" },
  { cle: "FACTURE", label: "Facture", court: "Facture" },
  { cle: "LIVRAISON", label: "Livraison", court: "Livraison" },
  { cle: "CLOTURE", label: "Clôture", court: "Clôture" },
] as const;

export type CleEtape = (typeof ETAPES_FLUX)[number]["cle"];

export const STATUTS_OR: Record<
  string,
  { label: string; chip: string; dot: string; texte: string }
> = {
  EN_ATTENTE: {
    label: "En attente",
    chip: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
    dot: "bg-amber-500",
    texte: "text-amber-700 dark:text-amber-300",
  },
  EN_COURS: {
    label: "En cours",
    chip: "border-primary/30 bg-primary/10 text-primary",
    dot: "bg-primary",
    texte: "text-primary",
  },
  CLOTURE: {
    label: "Clôturé",
    chip: "border-emerald-600/25 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
    dot: "bg-emerald-600",
    texte: "text-emerald-700 dark:text-emerald-300",
  },
};

export const METHODES_PAIEMENT: Record<string, string> = {
  ESPECES: "Espèces",
  MOBILE_MONEY: "Mobile Money",
  VIREMENT: "Virement",
  CHEQUE: "Chèque",
};

export const TYPES_PAIEMENT: Record<string, string> = {
  ACOMPTE: "Acompte",
  PICKLIST: "Picklist",
  SOLDE_FINAL: "Solde final",
};

export function formaterFcfa(valeur: number): string {
  return `${Math.round(Number(valeur) || 0).toLocaleString("fr-FR")} FCFA`;
}

export function formaterFcfaCompact(valeur: number): string {
  if (valeur >= 1_000_000) return `${(valeur / 1_000_000).toFixed(1).replace(".", ",")} M`;
  if (valeur >= 1_000) return `${Math.round(valeur / 1000)} k`;
  return String(Math.round(valeur));
}

export function formatDateCourte(valeur: string | Date | null | undefined): string {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateJourMois(valeur: string | Date | null | undefined): string {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

export function formatHeure(valeur: string | Date): string {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Douala",
  });
}

export function indexEtape(etape: string): number {
  const index = ETAPES_FLUX.findIndex((item) => item.cle === etape);
  return index >= 0 ? index : 0;
}
