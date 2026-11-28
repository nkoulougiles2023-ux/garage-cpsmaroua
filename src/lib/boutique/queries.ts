import { db } from "@/lib/db";
import type { Commande, CommandeLigne } from "@prisma/client";

export type PiecePublique = {
  id: string;
  codeBarre: string;
  designation: string;
  categorie: string | null;
  prixUnitaire: number;
  quantiteEnStock: number;
  description: string | null;
  /** true quand la base n'est pas joignable : catalogue de démonstration. */
  demo?: boolean;
};

/**
 * Catalogue de secours. Il n'est affiché que si la base est momentanément
 * injoignable (le site public ne doit jamais montrer une page cassée) ;
 * les boutons sont désactivés pour ne pas créer de commande fantôme.
 */
export const PIECES_DEMO: PiecePublique[] = [
  { id: "demo-1", codeBarre: "CPS-0001", designation: "Filtre à huile moteur Toyota — Hilux / Land Cruiser", categorie: "Filtration", prixUnitaire: 3500, quantiteEnStock: 24, description: null, demo: true },
  { id: "demo-2", codeBarre: "CPS-0014", designation: "Plaquettes de frein avant Toyota Hilux", categorie: "Freinage", prixUnitaire: 18500, quantiteEnStock: 12, description: null, demo: true },
  { id: "demo-3", codeBarre: "CPS-0031", designation: "Amortisseur avant à gaz — utilitaire", categorie: "Suspension", prixUnitaire: 45000, quantiteEnStock: 8, description: null, demo: true },
  { id: "demo-4", codeBarre: "CPS-0042", designation: "Batterie 12 V 100 Ah — poids lourd", categorie: "Électricité", prixUnitaire: 85000, quantiteEnStock: 6, description: null, demo: true },
  { id: "demo-5", codeBarre: "CPS-0056", designation: "Pneu 185/65 R15 — tourisme", categorie: "Pneumatique", prixUnitaire: 42000, quantiteEnStock: 16, description: null, demo: true },
  { id: "demo-6", codeBarre: "CPS-0063", designation: "Huile moteur 15W40 — bidon 5 L", categorie: "Lubrifiants", prixUnitaire: 22000, quantiteEnStock: 30, description: null, demo: true },
  { id: "demo-7", codeBarre: "CPS-0074", designation: "Kit de distribution — courroie + galets", categorie: "Moteur", prixUnitaire: 28000, quantiteEnStock: 5, description: null, demo: true },
  { id: "demo-8", codeBarre: "CPS-0088", designation: "Phare avant droit — Toyota Hilux", categorie: "Carrosserie", prixUnitaire: 65000, quantiteEnStock: 4, description: null, demo: true },
  { id: "demo-9", codeBarre: "CPS-0092", designation: "Kit d'embrayage — Isuzu D-Max", categorie: "Transmission", prixUnitaire: 120000, quantiteEnStock: 3, description: null, demo: true },
  { id: "demo-10", codeBarre: "CPS-0101", designation: "Alternateur 14 V — utilitaire", categorie: "Électricité", prixUnitaire: 95000, quantiteEnStock: 4, description: null, demo: true },
  { id: "demo-11", codeBarre: "CPS-0112", designation: "Filtre à gasoil — moteur diesel", categorie: "Filtration", prixUnitaire: 7500, quantiteEnStock: 18, description: null, demo: true },
  { id: "demo-12", codeBarre: "CPS-0120", designation: "Plaquettes de frein arrière — camion", categorie: "Freinage", prixUnitaire: 26500, quantiteEnStock: 9, description: null, demo: true },
];

export type ResultatCatalogue = {
  pieces: PiecePublique[];
  source: "db" | "demo";
  categories: string[];
};

/**
 * Catalogue public : uniquement les pièces marquées en vente et réellement
 * disponibles en stock. En cas d'échec base, retourne un catalogue de
 * démonstration marqué `demo` (jamais de page cassée, jamais de commande).
 */
export async function getCataloguePublic(): Promise<ResultatCatalogue> {
  try {
    const pieces = await db.piece.findMany({
      where: { enVenteEnLigne: true, quantiteEnStock: { gt: 0 } },
      orderBy: [{ categorie: "asc" }, { designation: "asc" }],
      select: {
        id: true,
        codeBarre: true,
        designation: true,
        categorie: true,
        prixUnitaire: true,
        quantiteEnStock: true,
        description: true,
      },
      take: 120,
    });

    return {
      pieces,
      source: "db",
      categories: Array.from(new Set(pieces.map((p) => p.categorie).filter(Boolean) as string[])),
    };
  } catch (erreur) {
    console.error("Catalogue public indisponible, catalogue de secours:", erreur);
    return {
      pieces: PIECES_DEMO,
      source: "demo",
      categories: Array.from(new Set(PIECES_DEMO.map((p) => p.categorie).filter(Boolean) as string[])),
    };
  }
}

/** Une pièce par catégorie, pour la vitrine de l'accueil. */
export function selectionVitrine(pieces: PiecePublique[], maximum = 8): PiecePublique[] {
  const parCategorie = new Map<string, PiecePublique>();
  for (const piece of pieces) {
    const cle = piece.categorie ?? "Divers";
    if (!parCategorie.has(cle)) parCategorie.set(cle, piece);
    if (parCategorie.size >= maximum) break;
  }
  if (parCategorie.size < maximum) {
    for (const piece of pieces) {
      if (parCategorie.size >= maximum) break;
      if (!Array.from(parCategorie.values()).some((p) => p.id === piece.id)) {
        parCategorie.set(`extra-${piece.id}`, piece);
      }
    }
  }
  return Array.from(parCategorie.values());
}

export type CommandeComplete = Commande & { lignes: CommandeLigne[] };

export async function getCommandeParNumero(numero: string): Promise<CommandeComplete | null> {
  try {
    return await db.commande.findUnique({
      where: { numero },
      include: { lignes: true },
    });
  } catch (erreur) {
    console.error("Lecture commande impossible:", erreur);
    return null;
  }
}

export async function compterCommandesEnAttente(): Promise<number> {
  try {
    return await db.commande.count({
      where: { statut: { in: ["EN_ATTENTE_PAIEMENT", "PAIEMENT_EN_VERIFICATION"] } },
    });
  } catch {
    return 0;
  }
}
