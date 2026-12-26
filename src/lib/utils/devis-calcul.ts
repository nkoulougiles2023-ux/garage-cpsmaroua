/**
 * Taxes optionnelles des devis CPS (décision du contrôleur, 26/12/2026).
 *
 * La TVA (19,25 %) et l'IR (5,5 %) sont calculés sur le total HT du devis
 * (lignes + main-d'œuvre), arrondis au franc, puis AJOUTÉS au total.
 * Le contrôleur active ou retire chaque taxe dans le devis ; une taxe retirée
 * n'apparaît ni dans le devis ni dans la proforma / facture qui en découlent.
 */

export const TAUX_TVA_DEVIS = 19.25;
export const TAUX_IR_DEVIS = 5.5;
export const LIBELLE_IR_DEVIS = "IR";

export type TotauxDevis = {
  montantHT: number;
  tva: number;
  ir: number;
  montantTTC: number;
  netAPayer: number;
};

export function calculerTotauxAjoutes(
  montantHT: number,
  tvaPourcent = 0,
  irPourcent = 0,
): TotauxDevis {
  const base = Math.max(0, Math.round(Number.isFinite(montantHT) ? montantHT : 0));
  const tauxTva = Number.isFinite(tvaPourcent) && tvaPourcent > 0 ? tvaPourcent : 0;
  const tauxIr = Number.isFinite(irPourcent) && irPourcent > 0 ? irPourcent : 0;
  const tva = Math.round((base * tauxTva) / 100);
  const ir = Math.round((base * tauxIr) / 100);
  const montantTTC = base + tva + ir;
  return { montantHT: base, tva, ir, montantTTC, netAPayer: montantTTC };
}

/** Taux officiels CPS : TVA 19,25 % et IR 5,5 % lorsque la case est cochée, sinon 0. */
export function tauxDevisDepuisActivation(tvaActive: boolean, irActive: boolean) {
  return {
    tvaPourcent: tvaActive ? TAUX_TVA_DEVIS : 0,
    irPourcent: irActive ? TAUX_IR_DEVIS : 0,
  };
}

export function taxesActivesDepuisDevis(devis: {
  tvaPourcent?: number | null;
  retenuePourcent?: number | null;
  montantTVA?: number | null;
  montantRetenue?: number | null;
} | null | undefined) {
  if (!devis) return { tvaActive: false, irActive: false };
  return {
    tvaActive: Number(devis.tvaPourcent ?? 0) > 0 || Number(devis.montantTVA ?? 0) > 0,
    irActive: Number(devis.retenuePourcent ?? 0) > 0 || Number(devis.montantRetenue ?? 0) > 0,
  };
}
