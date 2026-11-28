"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import {
  annulationSchema,
  commandeSchema,
  declarationPaiementSchema,
  demandeDevisSchema,
  normaliserTelephone,
} from "@/lib/validators/boutique";
import {
  encaisserCommande,
  fraisLivraisonPour,
  genererNumeroUnique,
  notifierPersonnel,
  STATUTS_ENCAISSABLES,
} from "@/lib/boutique/orders";
import {
  demarrerPaiementOrange,
  rafraichirStatutCommande,
} from "@/lib/boutique/paiement";
import type { CommandeComplete } from "@/lib/boutique/orders";
import { STATUT_LABELS } from "@/lib/boutique/config";

export type ChampErreurs = Record<string, string>;

export type ResultatCommande =
  | {
      ok: true;
      numero: string;
      mode: "webpay" | "ussd" | "retrait";
      url?: string;
      message?: string;
    }
  | { ok: false; message: string; champs?: ChampErreurs };

export type ResultatSimple =
  | { ok: true; message: string }
  | { ok: false; message: string; champs?: ChampErreurs };

function erreursZod(erreur: { issues: ReadonlyArray<{ path: PropertyKey[]; message: string }> }): ChampErreurs {
  const champs: ChampErreurs = {};
  for (const probleme of erreur.issues) {
    const cle = String(probleme.path[0] ?? "_");
    if (!champs[cle]) champs[cle] = probleme.message;
  }
  return champs;
}

function premierMessage(champs: ChampErreurs, repli: string): string {
  return Object.values(champs)[0] ?? repli;
}

// ------------------------------------------------------------------
// Demande de devis (formulaire public)
// ------------------------------------------------------------------

export async function creerDemandeDevis(donnees: unknown): Promise<ResultatSimple> {
  const analyse = demandeDevisSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premierMessage(champs, "Vérifiez le formulaire."), champs };
  }

  const { siteWeb, ...demande } = analyse.data;
  if (siteWeb && siteWeb.length > 0) {
    // Piège anti-spam : on répond comme si tout allait bien.
    return { ok: true, message: "Merci, votre demande est enregistrée." };
  }

  const telephone = normaliserTelephone(demande.telephone);

  try {
    const recentes = await db.demandeDevis.count({
      where: {
        telephone,
        createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
      },
    });
    if (recentes >= 3) {
      return {
        ok: false,
        message:
          "Trois demandes récentes avec ce numéro. Appelez directement l'atelier au 694 44 49 35.",
      };
    }

    await db.demandeDevis.create({
      data: {
        nom: demande.nom,
        telephone,
        email: demande.email ?? null,
        service: demande.service?.trim() || null,
        vehicule: demande.vehicule?.trim() || null,
        message: demande.message?.trim() || null,
      },
    });

    await notifierPersonnel({
      titre: "Nouvelle demande de devis",
      message: `${demande.nom} · ${telephone}${demande.service ? ` · ${demande.service}` : ""}`,
      lien: "/commandes-boutique",
    });

    revalidatePath("/commandes-boutique");

    return {
      ok: true,
      message:
        "Demande enregistrée. L'atelier vous rappelle au numéro indiqué pour établir le devis.",
    };
  } catch (erreur) {
    console.error("Création de la demande de devis impossible:", erreur);
    return {
      ok: false,
      message: "Enregistrement impossible pour le moment. Appelez l'atelier au 694 44 49 35.",
    };
  }
}

// ------------------------------------------------------------------
// Commande boutique
// ------------------------------------------------------------------

export async function creerCommande(donnees: unknown): Promise<ResultatCommande> {
  const analyse = commandeSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premierMessage(champs, "Vérifiez votre commande."), champs };
  }

  const saisie = analyse.data;
  const telephone = normaliserTelephone(saisie.telephone);

  try {
    const recentes = await db.commande.count({
      where: { telephone, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (recentes >= 5) {
      return {
        ok: false,
        message:
          "Trop de commandes récentes avec ce numéro. Appelez l'atelier au 694 44 49 35.",
      };
    }

    const ids = saisie.lignes.map((ligne) => ligne.pieceId);
    const pieces = await db.piece.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        codeBarre: true,
        designation: true,
        categorie: true,
        prixUnitaire: true,
        quantiteEnStock: true,
        enVenteEnLigne: true,
      },
    });

    const parId = new Map(pieces.map((piece) => [piece.id, piece]));
    const lignes: Prisma.CommandeLigneCreateWithoutCommandeInput[] = [];
    let sousTotal = 0;

    // Regroupe les doublons de pièce : la quantité totale commandée doit tenir
    // dans le stock, pas chaque ligne prise isolément.
    const quantites = new Map<string, number>();
    for (const ligne of saisie.lignes) {
      const cumul = (quantites.get(ligne.pieceId) ?? 0) + ligne.quantite;
      if (cumul > 20) {
        return { ok: false, message: "Quantité maximale : 20 par pièce" };
      }
      quantites.set(ligne.pieceId, cumul);
    }

    for (const [pieceId, quantite] of quantites) {
      const piece = parId.get(pieceId);
      if (!piece) {
        return { ok: false, message: "Une pièce du panier n'existe plus au magasin." };
      }
      if (!piece.enVenteEnLigne) {
        return {
          ok: false,
          message: `« ${piece.designation} » n'est pas vendue en ligne.`,
        };
      }
      if (piece.quantiteEnStock < quantite) {
        return {
          ok: false,
          message: `Stock insuffisant pour « ${piece.designation} » (${piece.quantiteEnStock} disponible${piece.quantiteEnStock > 1 ? "s" : ""}).`,
        };
      }
      const totalLigne = piece.prixUnitaire * quantite;
      sousTotal += totalLigne;
      lignes.push({
        piece: { connect: { id: piece.id } },
        designation: piece.designation,
        categorie: piece.categorie,
        prixUnitaire: piece.prixUnitaire,
        quantite,
      });
    }

    const fraisLivraison = fraisLivraisonPour(saisie.livraison, sousTotal);
    const total = sousTotal + fraisLivraison;
    const numero = await genererNumeroUnique();

    let commande: CommandeComplete;
    try {
      commande = await db.commande.create({
        data: {
          numero,
          nomClient: saisie.nomClient,
          telephone,
          email: saisie.email ?? null,
          ville: saisie.ville?.trim() || "Maroua",
          adresse: saisie.adresse?.trim() || null,
          note: saisie.note?.trim() || null,
          modePaiement: saisie.modePaiement,
          livraison: saisie.livraison,
          statut: "EN_ATTENTE_PAIEMENT",
          sousTotal,
          fraisLivraison,
          total,
          lignes: { create: lignes },
        },
        include: { lignes: true },
      });
    } catch (erreur) {
      if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
        return {
          ok: false,
          message: "Conflit de numéro de commande. Merci de réessayer.",
        };
      }
      throw erreur;
    }

    await notifierPersonnel({
      titre: `Nouvelle commande ${commande.numero}`,
      message: `${commande.nomClient} · ${commande.telephone} · ${total.toLocaleString("fr-FR")} FCFA · ${commande.lignes.length} ligne(s)`,
      lien: "/commandes-boutique",
    });

    revalidatePath("/commandes-boutique");

    if (saisie.modePaiement === "RETRAIT_ATELIER") {
      return {
        ok: true,
        numero: commande.numero,
        mode: "retrait",
        message: "Commande enregistrée. Le règlement se fait à l'atelier au retrait.",
      };
    }

    const demarrage = await demarrerPaiementOrange(commande);
    if (demarrage.mode === "webpay") {
      return { ok: true, numero: commande.numero, mode: "webpay", url: demarrage.url };
    }

    return {
      ok: true,
      numero: commande.numero,
      mode: "ussd",
      message: demarrage.message,
    };
  } catch (erreur) {
    console.error("Création de commande impossible:", erreur);
    return {
      ok: false,
      message:
        "Commande impossible pour le moment. Réessayez ou appelez l'atelier au 694 44 49 35.",
    };
  }
}

// ------------------------------------------------------------------
// Déclaration de paiement USSD par le client
// ------------------------------------------------------------------

export async function declarerPaiementOrange(donnees: unknown): Promise<ResultatSimple> {
  const analyse = declarationPaiementSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premierMessage(champs, "Vérifiez la référence."), champs };
  }

  try {
    const commande = await db.commande.findUnique({
      where: { numero: analyse.data.numero },
    });
    if (!commande) {
      return { ok: false, message: "Commande introuvable." };
    }
    if (commande.statut === "PAYEE") {
      return { ok: true, message: "Cette commande est déjà réglée." };
    }
    if (commande.statut === "ANNULEE") {
      return { ok: false, message: "Cette commande a été annulée." };
    }

    const declaration = await db.commande.updateMany({
      where: { id: commande.id, statut: { in: [...STATUTS_ENCAISSABLES] } },
      data: {
        referenceDeclaree: analyse.data.reference,
        statut: "PAIEMENT_EN_VERIFICATION",
      },
    });
    if (declaration.count === 0) {
      return { ok: false, message: "Cette commande n'est plus modifiable." };
    }

    await notifierPersonnel({
      titre: `Paiement Orange Money déclaré — ${commande.numero}`,
      message: `Référence : ${analyse.data.reference} · ${commande.total.toLocaleString("fr-FR")} FCFA`,
      lien: "/commandes-boutique",
    });

    revalidatePath(`/boutique/commande/${commande.numero}`);
    revalidatePath("/commandes-boutique");

    return {
      ok: true,
      message:
        "Référence enregistrée. L'atelier vérifie la transaction Orange Money et prépare votre commande.",
    };
  } catch (erreur) {
    console.error("Déclaration de paiement impossible:", erreur);
    return { ok: false, message: "Enregistrement impossible. Appelez l'atelier." };
  }
}

// ------------------------------------------------------------------
// Personnel de l'atelier
// ------------------------------------------------------------------

async function membreDuPersonnel(): Promise<{ id: string } | null> {
  const session = await auth();
  const utilisateur = session?.user as { id?: string; role?: string } | undefined;
  if (!utilisateur?.id) return null;
  if (utilisateur.role !== "ADMIN" && utilisateur.role !== "MAGASINIER") return null;
  return { id: utilisateur.id };
}

export async function validerPaiementCommande(commandeId: string): Promise<ResultatSimple> {
  const membre = await membreDuPersonnel();
  if (!membre) {
    return { ok: false, message: "Action réservée à l'administration et au magasin." };
  }

  const resultat = await encaisserCommande({
    commandeId,
    acteurId: membre.id,
  });

  if (!resultat.ok) {
    return { ok: false, message: resultat.message ?? "Validation impossible." };
  }

  revalidatePath("/commandes-boutique");
  revalidatePath("/boutique");
  revalidatePath("/");
  return {
    ok: true,
    message: resultat.dejaPayee
      ? "Cette commande était déjà payée."
      : "Paiement validé, pièces sorties du stock.",
  };
}

export async function annulerCommande(
  commandeId: string,
  motif?: string
): Promise<ResultatSimple> {
  const membre = await membreDuPersonnel();
  if (!membre) {
    return { ok: false, message: "Action réservée à l'administration et au magasin." };
  }

  const analyse = annulationSchema.safeParse({ commandeId, motif });
  if (!analyse.success) {
    return { ok: false, message: "Données d'annulation invalides." };
  }

  const commande = await db.commande.findUnique({ where: { id: commandeId } });
  if (!commande) return { ok: false, message: "Commande introuvable." };
  if (commande.statut === "PAYEE") {
    return {
      ok: false,
      message: "Commande déjà payée : un remboursement doit être traité manuellement.",
    };
  }

  const annulation = await db.commande.updateMany({
    where: { id: commandeId, statut: { in: [...STATUTS_ENCAISSABLES] } },
    data: {
      statut: "ANNULEE",
      motifAnnulation: analyse.data.motif?.trim() || "Annulée par l'atelier",
    },
  });
  if (annulation.count === 0) {
    return { ok: false, message: "Commande déjà payée ou déjà annulée." };
  }

  revalidatePath("/commandes-boutique");
  return { ok: true, message: `Commande ${commande.numero} annulée.` };
}

// ------------------------------------------------------------------
// Suivi public d'une commande (polling après paiement Orange)
// ------------------------------------------------------------------

export async function suivreCommande(numero: string): Promise<
  | {
      ok: true;
      statut: string;
      libelle: string;
      referenceDeclaree: string | null;
    }
  | { ok: false; message: string }
> {
  if (!/^CMD-\d{4}-[A-Z0-9]{4,10}$/.test(numero)) {
    return { ok: false, message: "Référence invalide." };
  }

  const commande = await rafraichirStatutCommande(numero);
  if (!commande) return { ok: false, message: "Commande introuvable." };

  return {
    ok: true,
    statut: commande.statut,
    libelle: STATUT_LABELS[commande.statut] ?? commande.statut,
    referenceDeclaree: commande.referenceDeclaree ?? null,
  };
}

// ------------------------------------------------------------------
// Demandes de devis (traitement par le personnel)
// ------------------------------------------------------------------

export async function marquerDemandeTraitee(demandeId: string): Promise<ResultatSimple> {
  const session = await auth();
  const utilisateur = session?.user as { id?: string; role?: string } | undefined;
  const autorise =
    utilisateur?.role === "ADMIN" ||
    utilisateur?.role === "MAGASINIER" ||
    utilisateur?.role === "RECEPTIONNISTE";

  if (!autorise) {
    return { ok: false, message: "Action réservée au personnel de l'atelier." };
  }
  if (!demandeId) {
    return { ok: false, message: "Demande introuvable." };
  }

  const demande = await db.demandeDevis.update({
    where: { id: demandeId },
    data: { statut: "TRAITEE" },
  });

  revalidatePath("/commandes-boutique");
  return { ok: true, message: `Demande de ${demande.nom} marquée comme traitée.` };
}
