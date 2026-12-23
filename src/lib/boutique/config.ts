/**
 * Données de l'enseigne et règles commerciales de la boutique publique.
 * Sources : bandeau officiel CPS1.png / plaque CPS2.png (enseigne, adresse,
 * téléphones, mentions légales) et application interne (taux horaire).
 *
 * Les valeurs marquées « à confirmer » sont des hypothèses commerciales
 * explicites : elles se règlent ici, en un seul endroit.
 */

export const GARAGE = {
  enseigne: "Garages CPS Maroua",
  nom: "GARAGES CPS MAROUA",
  raisonSociale: "Centre Polytechnique du Sahel (Sarl)",
  baseline:
    "Réparation automobile · Poids lourds · Formation professionnelle · Auto-école · Véhicules d'occasion",

  adresseLigne1: "Face Stade Municipal",
  adresseLigne2: "BP 313 — Maroua, Cameroun",
  ville: "Maroua",

  telephonePrincipal: "+237 694 44 49 35",
  telephoneSecondaire: "+237 677 51 43 38",
  telHref: "tel:+237694444935",
  telSecondaireHref: "tel:+237677514338",

  /** Rendez-vous & demandes de service — contact prioritaire. */
  telephoneRendezVous: "+237 655 00 93 13",
  telRendezVousHref: "tel:+237655009313",
  whatsappRendezVous: "https://wa.me/237655009313",
  rendezVousNom: "Nazifa Saidou",
  rendezVousRole: "Cheffe du garage",

  /** Visuels de la cheffe du garage — fournis par la direction (20/12/2026). */
  cheffePortrait: "/media/nazifa-saidou-portrait.webp",
  cheffeMedaillon: "/media/nazifa-saidou-medaillon.webp",
  cheffeVideo: "/media/nazifa-saidou-accueil.mp4",
  cheffeVideoPoster: "/media/nazifa-saidou-accueil-poster.jpg",

  /** Direction — affichée en dernier. */
  telephoneDirection: "+237 693 57 79 89",
  telDirectionHref: "tel:+237693577989",
  directionNom: "M. Madi",

  whatsapp: "https://wa.me/237694444935",
  email: "centrepolytechniquesahel@yahoo.com",
  mailto: "mailto:centrepolytechniquesahel@yahoo.com",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Garages+CPS+Maroua+Cameroun",

  /** Taux réellement configuré dans l'application (TAUX_HORAIRE_MAIN_OEUVRE). */
  tauxHoraire: 10000,

  /** Frais de livraison — hypothèse commerciale à confirmer par le gérant. */
  fraisLivraisonMaroua: 1000,
  seuilLivraisonOfferte: 50000,

  /** Encaissement Orange Money (numéro affiché sur le bandeau officiel). */
  orangeMoneyNumero: "694 44 49 35",
  orangeMoneyUssd: "#150#",

  mentions: {
    rccm: "RC/MVR/18/B/063",
    contribuable: "M021812675810Z",
    decision:
      "Décision n° 0031/DT/MINT/SG/DTR/SDPSR/SFCAM du 01/01/13",
    arrete:
      "Arrêté n° 009/MINEFOP/SG/DFOP/SDGS/SACD du 24 février 2011",
    banque: "SGBC Agence de Maroua — 06 08 0265039 08",
  },
} as const;

export const SERVICES_ATELIER = [
  {
    code: "01",
    slug: "tolerie",
    nom: "Tôlerie & carrosserie",
    description:
      "Redressage, remplacement d'éléments de carrosserie, ajustage des ouvrants et finition avant peinture.",
    tags: ["Voitures", "Utilitaires", "Camions"],
  },
  {
    code: "02",
    slug: "soudure",
    nom: "Soudure",
    description:
      "Soudure sur châssis, bennes, supports et structures métalliques. Réparation des points de rouille structurels.",
    tags: ["Châssis", "Bennes", "Structures"],
  },
  {
    code: "03",
    slug: "electricite",
    nom: "Électricité automobile",
    description:
      "Batteries, démarreurs, alternateurs, faisceaux et recherche de panne électrique sur tous types de véhicules.",
    tags: ["12V / 24V", "Diagnostic", "Faisceaux"],
  },
  {
    code: "04",
    slug: "poids-lourds",
    nom: "Poids lourds",
    description:
      "Camions et bus : moteur, transmission, freinage, suspension et interventions sur châssis.",
    tags: ["Camions", "Bus", "Flottes"],
  },
  {
    code: "05",
    slug: "poids-legers",
    nom: "Poids légers",
    description:
      "Voitures et utilitaires : entretien courant, freinage, suspension, distribution et embrayage.",
    tags: ["Vidange", "Freinage", "Suspension"],
  },
  {
    code: "06",
    slug: "mecanique",
    nom: "Mécanique générale & diagnostic",
    description:
      "Recherche de panne, réfection moteur, embrayage, boîte de vitesses et essai routier avant restitution.",
    tags: ["Diagnostic", "Moteur", "Essai routier"],
  },
  {
    code: "07",
    slug: "formation",
    nom: "Formation professionnelle",
    description:
      "Le Centre Polytechnique du Sahel forme aux métiers de la mécanique, de la soudure et de la maintenance automobile.",
    tags: ["Agrément MINEFOP", "Apprentissage"],
  },
  {
    code: "08",
    slug: "climatisation",
    nom: "Climatisation automobile",
    description:
      "Recharge et entretien du circuit de climatisation, recherche de fuite, compresseur, condenseur et ventilation d'habitacle.",
    tags: ["Recharge", "Compresseur", "Habitacle"],
  },
  {
    code: "09",
    slug: "pneumatique",
    nom: "Pneumatique",
    description:
      "Montage, équilibrage, réparation de crevaison, permutation et vente de pneus tourisme, 4x4 et poids lourd.",
    tags: ["Montage", "Équilibrage", "Vente"],
  },
  {
    code: "10",
    slug: "pieces",
    nom: "Vente de pièces détachées",
    description:
      "Pièces en stock au magasin : filtration, freinage, suspension, électricité, lubrifiants. Commandables en ligne avec paiement Orange Money.",
    tags: ["Magasin", "Stock", "Orange Money"],
  },
  {
    code: "11",
    slug: "auto-ecole",
    nom: "Auto-école",
    description:
      "Formation à la conduite : cursus normal en 2 mois ou accéléré en 1 mois, théorie et pratique, plus sessions de recyclage pour toutes les catégories de permis.",
    tags: ["2 mois / 1 mois", "Théorie & pratique", "Recyclage"],
  },
  {
    code: "12",
    slug: "vehicules-occasion",
    nom: "Vente de véhicules d'occasion",
    description:
      "Véhicules d'occasion contrôlés et révisés dans notre atelier avant la vente : achat, reprise et accompagnement pour trouver le véhicule adapté.",
    tags: ["Occasion", "Reprise", "Contrôle atelier"],
  },
] as const;

export const CIRCUIT_DOCUMENTAIRE = [
  {
    no: "01",
    nom: "Réception",
    description:
      "Kilométrage, carburant, état des pneus, lot de bord, pannes signalées. Le chauffeur signe son ordre de réparation (OR).",
    document: "OR signé",
  },
  {
    no: "02",
    nom: "Diagnostic",
    description:
      "Le chef d'atelier contrôle le véhicule et affecte chaque panne à une section et à un mécanicien.",
    document: "Pannes affectées",
  },
  {
    no: "03",
    nom: "Pièces",
    description:
      "Les pièces nécessaires sont prélevées au magasin, référencées par code-barres et rattachées à l'OR.",
    document: "Picklist + stock",
  },
  {
    no: "04",
    nom: "Contrôle",
    description:
      "Interventions terminées, essai routier, contrôle du travail et fiche de clôture du dossier.",
    document: "Fiche de clôture",
  },
  {
    no: "05",
    nom: "Restitution",
    description:
      "Facture détaillée pièces + main-d'œuvre, solde réglé, signature de sortie et restitution des clés.",
    document: "Facture détaillée",
  },
] as const;

export const MARQUES_PRISES_EN_CHARGE = [
  "Toyota",
  "Isuzu",
  "Nissan",
  "Ford",
  "Hyundai",
  "Suzuki",
  "Renault Trucks",
  "Mitsubishi",
  "Kia",
  "Peugeot",
] as const;

export const PILIERS_ENSEIGNE = [
  "Prestation de services",
  "Réparation automobile",
  "Vente de véhicules d'occasion",
  "Commerce général",
  "Formation professionnelle",
] as const;

export const LIVRAISON_LABELS: Record<string, string> = {
  RETRAIT: "Retrait à l'atelier",
  MAROUA: "Livraison à Maroua",
  AUTRE_VILLE: "Autre ville",
};

export const STATUT_LABELS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "En attente de paiement",
  PAIEMENT_EN_VERIFICATION: "Paiement en vérification",
  PAYEE: "Payée",
  ANNULEE: "Annulée",
};

/** Catégories d'affichage de la boutique, dans l'ordre de lecture. */
export const ORDRE_CATEGORIES = [
  "Filtration",
  "Freinage",
  "Suspension",
  "Moteur",
  "Électricité",
  "Transmission",
  "Pneumatique",
  "Lubrifiants",
  "Carrosserie",
  "Divers",
] as const;

export function categorieAffichage(categorie: string | null | undefined): string {
  return categorie && categorie.trim().length > 0 ? categorie : "Divers";
}

export function trierCategories(categories: string[]): string[] {
  const uniques = Array.from(new Set(categories));
  return uniques.sort((a, b) => {
    const ia = ORDRE_CATEGORIES.indexOf(a as (typeof ORDRE_CATEGORIES)[number]);
    const ib = ORDRE_CATEGORIES.indexOf(b as (typeof ORDRE_CATEGORIES)[number]);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b, "fr");
  });
}
