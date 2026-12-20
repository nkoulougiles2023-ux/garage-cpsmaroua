/**
 * Catalogue central des fonctionnalités (pages) et tâches (actions) de l’application CPS.
 * Ce fichier est pur (aucun accès base) et peut être importé côté serveur ou client.
 */

export type RoleKey = "ADMIN" | "RECEPTIONNISTE" | "MAGASINIER" | "CONTROLEUR" | "CLIENT";

export type PermissionDefinition = {
  key: string;
  label: string;
  group: string;
  description?: string;
  defaultRoles: RoleKey[];
  adminOnly?: boolean;
  nonAttribuable?: boolean;
};

export type PermissionsStockees = {
  pages: Record<string, boolean>;
  actions: Record<string, boolean>;
};

export type PermissionsEffectives = PermissionsStockees;

export const PAGE_DEFINITIONS: PermissionDefinition[] = [
  { key: "/dashboard", label: "Tableau de bord global", group: "Pilotage", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "MAGASINIER", "CONTROLEUR", "CLIENT"], nonAttribuable: true },
  { key: "/controleur", label: "Panneau de contrôle", group: "Pilotage", defaultRoles: ["ADMIN", "CONTROLEUR"] },
  { key: "/reception/dashboard", label: "Tableau de bord réception", group: "Pilotage", defaultRoles: ["ADMIN", "RECEPTIONNISTE"] },
  { key: "/reception/nouveau", label: "Nouvelle réception", group: "Dossiers", defaultRoles: ["ADMIN", "RECEPTIONNISTE"] },
  { key: "/dossiers", label: "Dossiers processus", group: "Dossiers", description: "Liste et consultation des dossiers clients.", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR", "MAGASINIER"] },
  { key: "/dossiers/nouveau", label: "Créer un dossier", group: "Dossiers", description: "Formulaire d’enregistrement d’un nouveau véhicule.", defaultRoles: ["ADMIN", "RECEPTIONNISTE"] },
  { key: "/ordres", label: "Ordres de réparation", group: "Dossiers", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR", "MAGASINIER"] },
  { key: "/vehicules", label: "Véhicules", group: "Dossiers", defaultRoles: ["ADMIN"] },
  { key: "/clients", label: "Clients & historique BASE", group: "Dossiers", description: "Répertoire clients, flotte et historique des factures importées de l’archive BASE.", defaultRoles: ["ADMIN", "CONTROLEUR", "RECEPTIONNISTE"] },
  { key: "/picklists", label: "Picklists", group: "Atelier & stock", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR", "MAGASINIER"] },
  { key: "/picklists/nouveau", label: "Créer une picklist", group: "Atelier & stock", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"] },
  { key: "/magasin", label: "Inventaire magasin", group: "Atelier & stock", defaultRoles: ["ADMIN", "MAGASINIER"] },
  { key: "/magasin/dashboard", label: "Tableau de bord magasin", group: "Atelier & stock", defaultRoles: ["ADMIN", "MAGASINIER"] },
  { key: "/magasin/entree", label: "Entrée de stock", group: "Atelier & stock", defaultRoles: ["ADMIN", "MAGASINIER"] },
  { key: "/magasin/mouvements", label: "Mouvements de stock", group: "Atelier & stock", defaultRoles: ["ADMIN", "MAGASINIER"] },
  { key: "/magasin/alertes", label: "Alertes stock bas", group: "Atelier & stock", defaultRoles: ["ADMIN", "MAGASINIER"] },
  { key: "/commandes-boutique", label: "Commandes boutique", group: "Boutique", defaultRoles: ["ADMIN", "MAGASINIER", "RECEPTIONNISTE"] },
  { key: "/bons-commande", label: "Bons de commande", group: "Facturation", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"] },
  { key: "/facturation-modeles", label: "Modèles de facturation", group: "Facturation", defaultRoles: ["ADMIN", "CONTROLEUR"] },
  { key: "/factures", label: "Factures", group: "Facturation", defaultRoles: ["ADMIN", "CONTROLEUR"] },
  { key: "/paiements", label: "Paiements", group: "Facturation", defaultRoles: ["ADMIN", "CONTROLEUR"] },
  { key: "/creances", label: "Recouvrement (créances)", group: "Facturation", defaultRoles: ["ADMIN", "CONTROLEUR"] },
  { key: "/rapports", label: "Rapports", group: "Pilotage", defaultRoles: ["ADMIN"] },
  { key: "/utilisateurs", label: "Gestion des utilisateurs", group: "Administration", defaultRoles: ["ADMIN"], adminOnly: true },
  { key: "/parametres", label: "Paramètres", group: "Administration", defaultRoles: ["ADMIN"], adminOnly: true },
  { key: "/mon-compte", label: "Mon compte", group: "Compte", defaultRoles: ["ADMIN", "RECEPTIONNISTE", "MAGASINIER", "CONTROLEUR", "CLIENT"] },
  { key: "/mes-reparations", label: "Mes réparations", group: "Espace client", defaultRoles: ["CLIENT"] },
  { key: "/mes-factures", label: "Mes factures", group: "Espace client", defaultRoles: ["CLIENT"] },
];

export const ACTION_DEFINITIONS: PermissionDefinition[] = [
  {
    key: "dossier.fiche",
    label: "Compléter / modifier la fiche d’enregistrement",
    group: "Processus client",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE"],
  },
  {
    key: "dossier.creer",
    label: "Créer un dossier / une fiche d’enregistrement",
    group: "Processus client",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE"],
  },
  {
    key: "client.modifier",
    label: "Mettre à jour les données d’un client",
    group: "Processus client",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"],
  },
  {
    key: "dossier.expertise",
    label: "Enregistrer et valider l’expertise",
    group: "Processus client",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE"],
  },
  {
    key: "dossier.devis",
    label: "Établir et enregistrer un devis",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.devis.accepter",
    label: "Marquer le devis accepté (accord client)",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.bc",
    label: "Enregistrer le bon de commande client",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.proforma.generer",
    label: "Générer la facture proforma",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.proforma.valider",
    label: "Valider la proforma et démarrer les travaux",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.facture",
    label: "Établir la facture finale",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "dossier.bordereau",
    label: "Enregistrer le bordereau de livraison",
    group: "Processus client",
    defaultRoles: ["ADMIN", "CONTROLEUR", "MAGASINIER"],
  },
  {
    key: "picklist.creer",
    label: "Créer une picklist",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"],
  },
  {
    key: "picklist.approuver",
    label: "Approuver une picklist",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN"],
  },
  {
    key: "picklist.signer",
    label: "Signer une picklist",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "picklist.livrer",
    label: "Livrer les pièces d’une picklist",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN", "MAGASINIER"],
  },
  {
    key: "stock.entree",
    label: "Créer une entrée de stock",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN", "MAGASINIER"],
  },
  {
    key: "stock.valider",
    label: "Valider une entrée de stock",
    group: "Atelier & stock",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "paiement.creer",
    label: "Encaisser / enregistrer un paiement",
    group: "Facturation",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"],
  },
  {
    key: "boncommande.creer",
    label: "Créer un bon de commande fournisseur",
    group: "Facturation",
    defaultRoles: ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"],
  },
  {
    key: "facture.emettre",
    label: "Émettre une proforma (facturation directe)",
    group: "Facturation",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "facture.creer",
    label: "Créer une facture directe",
    group: "Facturation",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "recouvrement.gerer",
    label: "Gérer le recouvrement et les relances",
    group: "Facturation",
    defaultRoles: ["ADMIN", "CONTROLEUR"],
  },
  {
    key: "utilisateurs.gerer",
    label: "Gérer les utilisateurs et les permissions",
    group: "Administration",
    defaultRoles: ["ADMIN"],
    adminOnly: true,
  },
  {
    key: "parametres.gerer",
    label: "Modifier les paramètres de l’application",
    group: "Administration",
    defaultRoles: ["ADMIN"],
    adminOnly: true,
  },
];

export const PAGE_PAR_DEFAUT = new Map(PAGE_DEFINITIONS.map((definition) => [definition.key, definition]));
export const ACTION_PAR_DEFAUT = new Map(ACTION_DEFINITIONS.map((definition) => [definition.key, definition]));

/** Normalise l’ancien format plat (chemins) et le nouveau format {pages, actions}. */
export function normaliserPermissions(raw: unknown): PermissionsStockees {
  const resultat: PermissionsStockees = { pages: {}, actions: {} };
  if (!raw || typeof raw !== "object") return resultat;

  const objet = raw as Record<string, unknown>;
  const pages = objet.pages;
  const actions = objet.actions;

  if (pages && typeof pages === "object") {
    for (const [cle, valeur] of Object.entries(pages as Record<string, unknown>)) {
      if (typeof valeur === "boolean") resultat.pages[cle] = valeur;
    }
  }
  if (actions && typeof actions === "object") {
    for (const [cle, valeur] of Object.entries(actions as Record<string, unknown>)) {
      if (typeof valeur === "boolean") resultat.actions[cle] = valeur;
    }
  }

  // Compatibilité avec les permissions enregistrées à plat (chemins uniquement).
  if (!pages && !actions) {
    for (const [cle, valeur] of Object.entries(objet)) {
      if (typeof valeur === "boolean" && cle.startsWith("/")) resultat.pages[cle] = valeur;
    }
  }

  return resultat;
}

/** Trouve la page la plus précise pour une URL (ex. /dossiers/abc → /dossiers). */
export function trouverPage(pathname: string): PermissionDefinition | undefined {
  const propre = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return PAGE_DEFINITIONS
    .filter((definition) => propre === definition.key || propre.startsWith(`${definition.key}/`))
    .sort((a, b) => b.key.length - a.key.length)[0];
}

export function estAdminOnly(definition?: PermissionDefinition): boolean {
  return Boolean(definition?.adminOnly);
}

export function permissionsEffectives(role: string, raw: unknown): PermissionsEffectives {
  const stockees = normaliserPermissions(raw);
  const pages: Record<string, boolean> = {};
  const actions: Record<string, boolean> = {};

  for (const definition of PAGE_DEFINITIONS) {
    if (role === "ADMIN") {
      pages[definition.key] = true;
    } else if (definition.adminOnly) {
      pages[definition.key] = false;
    } else if (stockees.pages[definition.key] !== undefined) {
      pages[definition.key] = stockees.pages[definition.key];
    } else {
      pages[definition.key] = definition.defaultRoles.includes(role as RoleKey);
    }
  }

  for (const definition of ACTION_DEFINITIONS) {
    if (role === "ADMIN") {
      actions[definition.key] = true;
    } else if (definition.adminOnly) {
      actions[definition.key] = false;
    } else if (stockees.actions[definition.key] !== undefined) {
      actions[definition.key] = stockees.actions[definition.key];
    } else {
      actions[definition.key] = definition.defaultRoles.includes(role as RoleKey);
    }
  }

  return { pages, actions };
}

/** Vérifie l’accès à une URL pour un rôle et des permissions effectives. */
export function pageAutorisee(role: string, permissions: PermissionsEffectives, pathname: string): boolean {
  const definition = trouverPage(pathname);
  if (!definition) return true;
  if (definition.adminOnly && role !== "ADMIN") return false;
  return permissions.pages[definition.key] !== false;
}

export function actionAutorisee(role: string, permissions: PermissionsEffectives, action: string): boolean {
  const definition = ACTION_PAR_DEFAUT.get(action);
  if (!definition) return false;
  if (definition.adminOnly && role !== "ADMIN") return false;
  return permissions.actions[action] !== false;
}

/** Valeur par défaut d’une page pour le rôle, avant permissions personnalisées. */
export function pageParDefaut(role: string, definition: PermissionDefinition): boolean {
  if (role === "ADMIN") return true;
  if (definition.adminOnly) return false;
  return definition.defaultRoles.includes(role as RoleKey);
}

export function actionParDefaut(role: string, definition: PermissionDefinition): boolean {
  if (role === "ADMIN") return true;
  if (definition.adminOnly) return false;
  return definition.defaultRoles.includes(role as RoleKey);
}

/** Liste des pages et actions qu’un administrateur peut attribuer (hors réservé admin). */
export function definitionsAttribuables() {
  return {
    pages: PAGE_DEFINITIONS.filter(
      (definition) =>
        !definition.adminOnly &&
        !definition.nonAttribuable &&
        !(definition.defaultRoles.length === 1 && definition.defaultRoles[0] === "CLIENT")
    ),
    actions: ACTION_DEFINITIONS.filter((definition) => !definition.adminOnly),
  };
}
