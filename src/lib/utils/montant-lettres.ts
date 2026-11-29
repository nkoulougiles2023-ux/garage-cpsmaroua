const UNITES = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
];

function sousCent(n: number): string {
  if (n < 17) return UNITES[n];
  if (n < 20) return "dix-" + UNITES[n - 10];
  if (n < 70) {
    const dizaine = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"][Math.floor(n / 10)];
    const unite = n % 10;
    if (unite === 0) return dizaine;
    if (unite === 1) return `${dizaine} et un`;
    return `${dizaine}-${UNITES[unite]}`;
  }
  if (n < 80) {
    const reste = n - 60;
    if (reste === 11) return "soixante et onze";
    return "soixante-" + sousCent(reste);
  }
  if (n < 100) {
    const reste = n - 80;
    if (reste === 0) return "quatre-vingts";
    return "quatre-vingt-" + sousCent(reste);
  }
  return "";
}

function sousMille(n: number): string {
  if (n < 100) return sousCent(n);
  const centaines = Math.floor(n / 100);
  const reste = n % 100;
  const prefixe = centaines === 1 ? "cent" : `${UNITES[centaines]} cent${reste === 0 ? "s" : ""}`;
  return reste === 0 ? prefixe : `${prefixe} ${sousCent(reste)}`;
}

function enLettres(n: number): string {
  if (n === 0) return "zéro";
  const milliards = Math.floor(n / 1_000_000_000);
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000);
  const milliers = Math.floor((n % 1_000_000) / 1000);
  const reste = n % 1000;
  const morceaux: string[] = [];

  if (milliards > 0) {
    morceaux.push(`${milliards === 1 ? "un" : enLettres(milliards)} milliard${milliards > 1 ? "s" : ""}`);
  }
  if (millions > 0) {
    morceaux.push(`${millions === 1 ? "un" : enLettres(millions)} million${millions > 1 ? "s" : ""}`);
  }
  if (milliers > 0) {
    morceaux.push(milliers === 1 ? "mille" : `${enLettres(milliers)} mille`);
  }
  if (reste > 0) {
    morceaux.push(sousMille(reste));
  }
  return morceaux.join(" ");
}

/** Montant FCFA en toutes lettres, en majuscules (ex. « QUARANTE-SEPT MILLE FRANCS CFA »). */
export function montantEnLettres(montant: number): string {
  const valeur = Math.round(Math.abs(montant));
  const texte = enLettres(valeur);
  return `${texte.toUpperCase()} FRANCS CFA`;
}
