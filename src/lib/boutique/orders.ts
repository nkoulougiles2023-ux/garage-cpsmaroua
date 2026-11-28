import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { GARAGE } from "@/lib/boutique/config";
import type { Commande, CommandeLigne } from "@prisma/client";

export type CommandeComplete = Commande & { lignes: CommandeLigne[] };

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function codeAleatoire(longueur = 8): string {
  let sortie = "";
  for (let i = 0; i < longueur; i += 1) {
    sortie += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return sortie;
}

/** Numéro lisible : CMD-2026-A7K2P9XQ (généré aléatoirement, non prédictible). */
export function genererNumeroCommande(): string {
  return `CMD-${new Date().getFullYear()}-${codeAleatoire()}`;
}

export async function genererNumeroUnique(): Promise<string> {
  for (let essai = 0; essai < 6; essai += 1) {
    const numero = genererNumeroCommande();
    const existante = await db.commande.findUnique({ where: { numero }, select: { id: true } });
    if (!existante) return numero;
  }
  return `CMD-${new Date().getFullYear()}-${codeAleatoire(10)}`;
}

export function fraisLivraisonPour(livraison: "RETRAIT" | "MAROUA" | "AUTRE_VILLE", sousTotal: number): number {
  if (livraison === "RETRAIT") return 0;
  if (livraison === "MAROUA") {
    return sousTotal >= GARAGE.seuilLivraisonOfferte ? 0 : GARAGE.fraisLivraisonMaroua;
  }
  return 0;
}

export const STATUTS_ENCAISSABLES = ["EN_ATTENTE_PAIEMENT", "PAIEMENT_EN_VERIFICATION"] as const;

/**
 * Encaisse une commande : passe la commande en PAYEE et sort les pièces du
 * stock, de façon atomique et idempotente. Seules les commandes en attente ou
 * en vérification peuvent être encaissées (une commande annulée ne peut pas
 * redevenir payée).
 */
export async function encaisserCommande(params: {
  commandeId: string;
  acteurId?: string;
  reference?: string;
}): Promise<{ ok: boolean; dejaPayee?: boolean; message?: string }> {
  const { commandeId, acteurId, reference } = params;

  try {
    return await db.$transaction(async (tx) => {
      const commande = await tx.commande.findUnique({
        where: { id: commandeId },
        include: { lignes: true },
      });

      if (!commande) return { ok: false, message: "Commande introuvable" };
      if (commande.statut === "PAYEE") return { ok: true, dejaPayee: true };

      const verrou = await tx.commande.updateMany({
        where: { id: commandeId, statut: { in: [...STATUTS_ENCAISSABLES] } },
        data: {
          statut: "PAYEE",
          ...(reference ? { referenceOrange: reference } : {}),
        },
      });

      if (verrou.count === 0) {
        return { ok: false, message: "Commande annulée ou déjà traitée" };
      }

      let acteur = acteurId;
      if (!acteur) {
        const membre = await tx.user.findFirst({
          where: { role: { in: ["ADMIN", "MAGASINIER"] }, isActive: true },
          select: { id: true },
          orderBy: { createdAt: "asc" },
        });
        acteur = membre?.id;
      }

      for (const ligne of commande.lignes) {
        if (!ligne.pieceId) continue;

        const decrement = await tx.piece.updateMany({
          where: { id: ligne.pieceId, quantiteEnStock: { gte: ligne.quantite } },
          data: { quantiteEnStock: { decrement: ligne.quantite } },
        });

        if (decrement.count === 0) {
          // Annule toute la transaction : l'encaissement est refusé proprement.
          throw new Error(`Stock insuffisant pour « ${ligne.designation} »`);
        }

        if (acteur) {
          await tx.mouvementStock.create({
            data: {
              pieceId: ligne.pieceId,
              type: "SORTIE",
              quantite: ligne.quantite,
              motif: `Vente boutique ${commande.numero}`,
              statutValidation: "VALIDE",
              valideParId: acteur,
              dateValidation: new Date(),
              effectueParId: acteur,
            },
          });
        }
      }

      return { ok: true };
    });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "Encaissement impossible";
    console.error("Encaissement commande:", message);
    return { ok: false, message };
  }
}

export async function notifierPersonnel(params: {
  titre: string;
  message: string;
  lien?: string;
}): Promise<void> {
  // Certains nombres formatés en français contiennent une espace fine
  // insécable (U+202F) que refusent les bases de données non UTF-8.
  const nettoyer = (valeur: string) => valeur.replace(/[\u202F\u00A0]/g, " ");
  const titre = nettoyer(params.titre);
  const message = nettoyer(params.message);
  try {
    const personnel = await db.user.findMany({
      where: { role: { in: ["ADMIN", "MAGASINIER", "RECEPTIONNISTE"] }, isActive: true },
      select: { id: true },
    });
    if (personnel.length === 0) return;

    await db.notification.createMany({
      data: personnel.map((membre) => ({
        userId: membre.id,
        titre,
        message,
        lien: params.lien,
      })),
    });
  } catch (erreur) {
    console.error("Notification personnel impossible:", erreur);
  }
}
