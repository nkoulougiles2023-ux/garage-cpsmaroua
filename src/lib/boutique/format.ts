const formateur = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

/** 18 500 FCFA */
export function fcfa(montant: number): string {
  return `${formateur.format(Math.round(montant))} FCFA`;
}

/** 18 500 (sans devise, pour les champs compacts) */
export function fcfaNombre(montant: number): string {
  return formateur.format(Math.round(montant));
}

export function formatNombre(montant: number): string {
  return formateur.format(Math.round(montant));
}
