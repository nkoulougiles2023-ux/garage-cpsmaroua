/**
 * Modèles de facturation prédéfinis, validés avec la direction.
 * Toute société non listée utilise le modèle STANDARD (particulier).
 *
 * Les formules de calcul reprennent les factures réelles fournies :
 * - STANDARD      : HT ; NET = HT (+ TVA - retenue éventuelle)
 * - IR_NET        : HT ; retenue IR sur HT ; NET = HT - IR  (CFAO)
 * - TTC_AIR       : montant saisi TTC ; AIR retenue ; HT = TTC - AIR ; NET = HT (OLAM)
 * - TVA_IR        : HT ; TVA ; IR ; TTC affiché = HT + TVA + IR ; NET = HT + TVA (FNE)
 * - TVA_AIR_NET   : HT ; TVA ; AIR ; TTC affiché = HT + TVA + AIR ; NET = HT - AIR (FEICOM)
 * - HT_SERVICES   : HT ; NET = HT (OCHA / PAM, avec bloc services rendus)
 */

export type FormuleFacturation =
  | "STANDARD"
  | "IR_NET"
  | "TTC_AIR"
  | "TVA_IR"
  | "TVA_AIR_NET"
  | "HT_SERVICES";

export type ProfilFacturation = {
  typeClient: "PARTICULIER" | "ENTREPRISE" | "ONG" | "ADMINISTRATION";
  modeleFacture: "STANDARD" | "PROFORMA";
  prefixeFacture: string | null;
  modeleNumero: string | null;
  doitMentions: string | null;
  tvaPourcent: number | null;
  retenuePourcent: number | null;
  libelleRetenue: string | null;
  afficherServices: boolean;
  modePaiement: string | null;
  delaiPaiement: string | null;
  garantie: string | null;
  attestationServicesFaits: boolean;
  afficherDetail: boolean;
  formuleFacturation: FormuleFacturation;
};

export type PresetFacturation = {
  id: string;
  label: string;
  aliases: string[];
  profil: ProfilFacturation;
  /** Préfixe conseillé (utilisé pour les ONG dont le sigle est dans le nom). */
  prefixeDepuisAlias?: boolean;
};

export const PROFIL_STANDARD: ProfilFacturation = {
  typeClient: "PARTICULIER",
  modeleFacture: "STANDARD",
  prefixeFacture: null,
  modeleNumero: null,
  doitMentions: null,
  tvaPourcent: null,
  retenuePourcent: null,
  libelleRetenue: null,
  afficherServices: false,
  modePaiement: null,
  delaiPaiement: null,
  garantie: null,
  attestationServicesFaits: false,
  afficherDetail: true,
  formuleFacturation: "STANDARD",
};

export const PRESETS_FACTURATION: PresetFacturation[] = [
  {
    id: "particulier",
    label: "Particulier — facture standard (sans TVA)",
    aliases: [],
    profil: PROFIL_STANDARD,
  },
  {
    id: "olam",
    label: "OLAM — AIR 5,5 % + DOIT (TTC/AIR/HT)",
    aliases: ["OLAM"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ENTREPRISE",
      prefixeFacture: "OLAM",
      modeleNumero: "{seq4}/{prefixe}/CPS/{mm}{yy}",
      doitMentions:
        "DOIT : OLAM CAMEROUN SA\nRC.DLA/1995/B/014347\nCC.M059500001389L\nN° STATISTIQUE : 7844101S 1U\nCAPITAL : 200 000 000 FCFA",
      retenuePourcent: 5.5,
      libelleRetenue: "AIR",
      formuleFacturation: "TTC_AIR",
    },
  },
  {
    id: "cfao",
    label: "CFAO Mobility — services rendus, retenue variable selon bon de commande",
    aliases: ["CFAO"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ENTREPRISE",
      prefixeFacture: "CFAO",
      modeleNumero: "{seq4}/{prefixe}/CPS/{mm}{yy}",
      doitMentions:
        "DOIT À : CFAO MOBILITY CAMEROON\nBP : 1217 DLA\nNUI : M 097100000634\nRCCM : RC/DLA/1987B/4060\nTEL : 233 50 64 00 / 233 42 64 10",
      // L'archive BASE montre que la majorité des factures CFAO ne subit
      // aucune retenue (NET = HT). Les mentions AIR 5,5 % / IR 2,2 % sont
      // variables selon le bon de commande : le profil reste STANDARD et
      // la retenue est saisie au cas par cas par le contrôleur.
      afficherServices: true,
      modePaiement: "Virement bancaire / Orange Money / Cash",
      delaiPaiement: "1 mois",
      formuleFacturation: "STANDARD",
    },
  },
  {
    id: "unhcr",
    label: "UNHCR — services rendus, 4 chiffres, sans retenue (IR 2,2 % ponctuelle)",
    aliases: ["UNHCR", "HCR"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ONG",
      prefixeFacture: "UNHCR",
      modeleNumero: "{seq4}/{prefixe}/CPS/{mm}{yy}",
      doitMentions: "DOIT : UNHCR",
      afficherServices: true,
      modePaiement: "Virement bancaire / Orange Money / Cash",
      delaiPaiement: "1 mois",
    },
  },
  {
    id: "solidarites",
    label: "Solidarités International — proforma, IR 2,2 %",
    aliases: ["SOLIDARITES INTERNATIONAL", "SOLIDARITE S INTERNATIONAL"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "SOLIDARITES",
      modeleNumero: "{seq4}/CPS/{mm}{yy}",
      doitMentions: "DOIT : SOLIDARITES INTERNATIONAL",
      retenuePourcent: 2.2,
      libelleRetenue: "IR",
      afficherServices: true,
      modePaiement: "Virement bancaire",
      delaiPaiement: "1 mois",
      formuleFacturation: "IR_NET",
    },
  },
  {
    id: "fne",
    label: "FNE — TVA 19,25 % + IR 5,5 %",
    aliases: ["FNE", "FONDS NATIONAL DE L EMPLOI", "FONDS NATIONAL DE L'EMPLOI"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ENTREPRISE",
      prefixeFacture: "FNE",
      modeleNumero: "{seq4}/CPS/{prefixe}/{yy}",
      doitMentions: "DOIT : FNE (Fonds National de l'Emploi)",
      tvaPourcent: 19.25,
      retenuePourcent: 5.5,
      libelleRetenue: "IR",
      afficherServices: true,
      modePaiement: "Virement bancaire",
      delaiPaiement: "1 mois",
      formuleFacturation: "TVA_IR",
    },
  },
  {
    id: "feicom",
    label: "FEICOM — TVA 19,25 % + AIR 5,5 %",
    aliases: ["FEICOM"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ADMINISTRATION",
      prefixeFacture: "FEICOM",
      modeleNumero: "{seq4}/CPS/{mm}{yy}",
      doitMentions: "DOIT : FEICOM",
      tvaPourcent: 19.25,
      retenuePourcent: 5.5,
      libelleRetenue: "AIR",
      afficherServices: true,
      modePaiement: "Virement bancaire",
      delaiPaiement: "1 mois",
      formuleFacturation: "TVA_AIR_NET",
    },
  },
  {
    id: "ocha-pam",
    label: "OCHA / PAM — proforma + services rendus",
    aliases: ["OCHA", "PAM"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "OCHA",
      modeleNumero: "{seq4}/{prefixe}/CPS/{mm}{yy}",
      afficherServices: true,
      modePaiement: "Virement bancaire / Orange Money / Cash",
      delaiPaiement: "1 mois",
      formuleFacturation: "HT_SERVICES",
    },
  },
  {
    id: "ong-proforma",
    label: "ONG / organisation — proforma (OIM, PNUD, ACMS, JHPIEGO…)",
    aliases: ["OIM", "PNUD", "ACMS", "JHPIEGO"],
    prefixeDepuisAlias: true,
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: null,
      modeleNumero: "{seq3}/{prefixe}/CPS/{yy}",
    },
  },
  {
    id: "acf",
    label: "ACF — proforma + attestation de services faits",
    aliases: ["ACF", "ACTION CONTRE LA FAIM"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "ACF",
      modeleNumero: "{seq4}/{prefixe}/CPS/{mm}{yy}",
      garantie: "Garantie batterie : 6 mois",
      attestationServicesFaits: true,
    },
  },
  {
    id: "cicr-cima",
    label: "CICR / CIMA — facture standard sans TVA ni retenue",
    aliases: ["CICR", "CIMA"],
    profil: {
      ...PROFIL_STANDARD,
      typeClient: "ENTREPRISE",
      modeleNumero: "{seq3}/CPS/{yy}",
    },
  },
];

function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}

/** Détecte le modèle à appliquer d'après le nom du client (OLAM, CFAO, …). */
export function detecterPreset(nomComplet: string): { preset: PresetFacturation; prefixe?: string } | null {
  const nom = normaliser(nomComplet);
  if (!nom) return null;

  for (const preset of PRESETS_FACTURATION) {
    if (preset.id === "particulier") continue;
    for (const alias of preset.aliases) {
      const cible = normaliser(alias);
      if (!cible) continue;
      const present = new RegExp(`(^| )${cible.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( |$)`).test(nom);
      if (present) {
        return { preset, prefixe: preset.prefixeDepuisAlias ? cible.split(" ")[0] : undefined };
      }
    }
  }
  return null;
}

/** Données Prisma à enregistrer pour appliquer un profil. */
export function donneesProfilDepuisPreset(preset: PresetFacturation, prefixeForce?: string) {
  const profil = preset.profil;
  return {
    typeClient: profil.typeClient,
    modeleFacture: profil.modeleFacture,
    prefixeFacture: prefixeForce ?? profil.prefixeFacture,
    modeleNumero: profil.modeleNumero,
    doitMentions: profil.doitMentions,
    tvaPourcent: profil.tvaPourcent,
    retenuePourcent: profil.retenuePourcent,
    libelleRetenue: profil.libelleRetenue,
    afficherServices: profil.afficherServices,
    modePaiement: profil.modePaiement,
    delaiPaiement: profil.delaiPaiement,
    garantie: profil.garantie,
    attestationServicesFaits: profil.attestationServicesFaits,
    afficherDetail: profil.afficherDetail,
    formuleFacturation: profil.formuleFacturation,
  };
}
