import type { FormuleFacturation } from "@/lib/facturation-presets";

export type LigneFacture = {
  label: string;
  montant: number;
  negatif?: boolean;
  forte?: boolean;
};

export type CalculFacture = {
  formule: FormuleFacturation;
  montantHT: number;
  tva: number;
  retenue: number;
  montantTTC: number | null;
  netAPayer: number;
  lignes: LigneFacture[];
};

/**
 * Calculs de facturation propres à chaque société (formules reprises des
 * factures réelles). Le net à payer sert au montant en lettres et au PDF.
 */
export function calculerFacture(options: {
  formule?: string | null;
  montantTotal: number;
  tvaPourcent?: number | null;
  retenuePourcent?: number | null;
  libelleRetenue?: string | null;
}): CalculFacture {
  const formule = (options.formule ?? "STANDARD") as FormuleFacturation;
  const total = Math.round(options.montantTotal);
  const tauxTva = options.tvaPourcent ?? 0;
  const tauxRetenue = options.retenuePourcent ?? 0;
  const libelle = options.libelleRetenue || "IR";

  const tvaDe = (base: number) => Math.round((base * tauxTva) / 100);
  const retenueDe = (base: number) => Math.round((base * tauxRetenue) / 100);

  if (formule === "TTC_AIR") {
    // Montant saisi TTC ; AIR retenue à la source ; HT = TTC - AIR.
    const air = retenueDe(total);
    const ht = total - air;
    return {
      formule,
      montantHT: ht,
      tva: 0,
      retenue: air,
      montantTTC: total,
      netAPayer: ht,
      lignes: [
        { label: "MONTANT TTC", montant: total },
        { label: `${libelle} (${String(tauxRetenue).replace(".", ",")} %)`, montant: air, negatif: true },
        { label: "MONTANT HT", montant: ht },
        { label: "NET À PAYER", montant: ht, forte: true },
      ],
    };
  }

  if (formule === "TVA_IR") {
    // FNE : HT + TVA + IR affiché en TTC, net = HT + TVA.
    const ht = total;
    const tva = tvaDe(ht);
    const ir = retenueDe(ht);
    return {
      formule,
      montantHT: ht,
      tva,
      retenue: ir,
      montantTTC: ht + tva + ir,
      netAPayer: ht + tva,
      lignes: [
        { label: "MONTANT HT", montant: ht },
        { label: `TVA (${String(tauxTva).replace(".", ",")} %)`, montant: tva },
        { label: `${libelle} (${String(tauxRetenue).replace(".", ",")} %)`, montant: ir },
        { label: "MONTANT TTC", montant: ht + tva + ir, forte: true },
        { label: "NET À PAYER", montant: ht + tva, forte: true },
      ],
    };
  }

  if (formule === "TVA_AIR_NET") {
    // FEICOM : HT + TVA + AIR affiché en TTC, net = HT - AIR.
    const ht = total;
    const tva = tvaDe(ht);
    const air = retenueDe(ht);
    return {
      formule,
      montantHT: ht,
      tva,
      retenue: air,
      montantTTC: ht + tva + air,
      netAPayer: ht - air,
      lignes: [
        { label: "MONTANT HT", montant: ht },
        { label: `TVA (${String(tauxTva).replace(".", ",")} %)`, montant: tva },
        { label: `${libelle} (${String(tauxRetenue).replace(".", ",")} %)`, montant: air, negatif: true },
        { label: "MONTANT TTC", montant: ht + tva + air },
        { label: "NET À PAYER", montant: ht - air, forte: true },
      ],
    };
  }

  if (formule === "IR_NET") {
    // CFAO : HT - IR = net à payer.
    const ht = total;
    const ir = retenueDe(ht);
    return {
      formule,
      montantHT: ht,
      tva: 0,
      retenue: ir,
      montantTTC: null,
      netAPayer: ht - ir,
      lignes: [
        { label: "MONTANT HT", montant: ht },
        { label: `${libelle} (${String(tauxRetenue).replace(".", ",")} %)`, montant: ir, negatif: true },
        { label: "NET À PAYER", montant: ht - ir, forte: true },
      ],
    };
  }

  if (formule === "HT_SERVICES") {
    // OCHA / PAM : pas de TVA ni retenue appliquée, net = HT.
    return {
      formule,
      montantHT: total,
      tva: 0,
      retenue: 0,
      montantTTC: null,
      netAPayer: total,
      lignes: [
        { label: "MONTANT HT", montant: total },
        { label: "NET À PAYER", montant: total, forte: true },
      ],
    };
  }

  // STANDARD (particuliers, ONG, CICR/CIMA…) : HT (+ TVA - retenue).
  const ht = total;
  const tva = tvaDe(ht);
  const retenue = retenueDe(ht);
  const net = ht + tva - retenue;
  const lignes: LigneFacture[] = [{ label: "MONTANT HT", montant: ht }];
  if (tva > 0) lignes.push({ label: `TVA (${String(tauxTva).replace(".", ",")} %)`, montant: tva });
  if (retenue > 0) {
    lignes.push({
      label: `${libelle} (${String(tauxRetenue).replace(".", ",")} %)`,
      montant: retenue,
      negatif: true,
    });
  }
  lignes.push({ label: "NET À PAYER", montant: net, forte: true });
  return {
    formule: "STANDARD",
    montantHT: ht,
    tva,
    retenue,
    montantTTC: null,
    netAPayer: net,
    lignes,
  };
}
