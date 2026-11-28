import { db } from "@/lib/db";
import {
  creerPaiementWebpay,
  orangeMoneyConfigure,
  verifierStatutWebpay,
} from "@/lib/payments/orange-webpay";
import { encaisserCommande, notifierPersonnel, STATUTS_ENCAISSABLES, type CommandeComplete } from "@/lib/boutique/orders";

/** URL publique du site (Vercel, preview, ou variable explicite). */
export function urlSite(): string {
  const explicite = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicite) return explicite.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, "");
  }
  return (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Plafond d'un paiement Orange Money côté portefeuille client (XAF). */
export const PLAFOND_ORANGE_MONEY = 1_000_000;

export type DemarragePaiement =
  | { mode: "webpay"; url: string }
  | { mode: "ussd"; message: string };

async function passerEnVerification(commandeId: string): Promise<void> {
  try {
    await db.commande.updateMany({
      where: { id: commandeId, statut: { in: ["EN_ATTENTE_PAIEMENT"] } },
      data: { statut: "PAIEMENT_EN_VERIFICATION" },
    });
  } catch (erreur) {
    console.error("Passage en vérification impossible:", erreur);
  }
}

/**
 * Démarre le paiement Orange Money d'une commande :
 * - Webpay si les identifiants marchand sont configurés (redirection Orange),
 * - sinon (ou en cas d'erreur API) : règlement USSD #150# avec référence de
 *   commande, validé ensuite par le personnel de l'atelier.
 */
export async function demarrerPaiementOrange(
  commande: CommandeComplete
): Promise<DemarragePaiement> {
  if (commande.total > PLAFOND_ORANGE_MONEY) {
    await passerEnVerification(commande.id);
    return {
      mode: "ussd",
      message:
        "Montant supérieur au plafond d'un paiement Orange Money (1 000 000 FCFA). L'atelier vous rappelle pour convenir du règlement.",
    };
  }

  if (!orangeMoneyConfigure()) {
    await passerEnVerification(commande.id);
    return {
      mode: "ussd",
      message:
        "Paiement par Orange Money : suivez les instructions de votre commande, l'atelier confirme la réception.",
    };
  }

  try {
    const paiement = await creerPaiementWebpay({
      orderId: commande.numero,
      montant: commande.total,
      referenceMarchand: "GARAGES CPS MAROUA",
      returnUrl: `${urlSite()}/boutique/commande/${commande.numero}?paiement=retour`,
      cancelUrl: `${urlSite()}/boutique/commande/${commande.numero}?paiement=annule`,
      notifUrl: `${urlSite()}/api/webhooks/orange-money`,
    });

    await db.commande.update({
      where: { id: commande.id },
      data: {
        referenceOrange: paiement.payToken,
        notifTokenOrange: paiement.notifToken || null,
        orderIdOrange: paiement.orderId,
        urlPaiement: paiement.paymentUrl,
      },
    });

    return { mode: "webpay", url: paiement.paymentUrl };
  } catch (erreur) {
    console.error("Création du paiement Orange Money impossible:", erreur);
    await passerEnVerification(commande.id);
    return {
      mode: "ussd",
      message:
        "Le paiement en ligne Orange Money est momentanément indisponible. Réglez via #150# puis confirmez la référence de transaction.",
    };
  }
}

/**
 * Interroge Orange si nécessaire puis renvoie l'état à jour de la commande.
 * Utilisé par la page de commande (polling) et le webhook.
 */
export async function rafraichirStatutCommande(
  numero: string
): Promise<CommandeComplete | null> {
  const commande = await db.commande.findUnique({
    where: { numero },
    include: { lignes: true },
  });
  if (!commande) return null;
  if (commande.statut === "PAYEE" || commande.statut === "ANNULEE") return commande;

  if (commande.referenceOrange && commande.orderIdOrange) {
    try {
      const resultat = await verifierStatutWebpay({
        orderId: commande.orderIdOrange,
        montant: commande.total,
        payToken: commande.referenceOrange,
      });

      if (resultat.statut === "SUCCESS") {
        const encaissement = await encaisserCommande({
          commandeId: commande.id,
          reference: resultat.txnid
            ? `OM:${resultat.txnid}`
            : commande.referenceOrange,
        });
        if (!encaissement.ok) {
          // Paiement capturé mais commande non honorée : on alerte l'atelier au
          // lieu de perdre l'information (remboursement / réapprovisionnement).
          await notifierPersonnel({
            titre: `Paiement Orange à traiter — ${commande.numero}`,
            message: `Paiement reçu mais encaissement impossible : ${encaissement.message ?? "erreur inconnue"}. Vérifier le stock et rembourser si nécessaire.`,
            lien: "/commandes-boutique",
          });
        }
      } else if (resultat.statut === "FAILED" || resultat.statut === "EXPIRED") {
        // Lien Orange expiré/échoué : on le retire pour laisser le repli USSD.
        await db.commande.updateMany({
          where: { id: commande.id, statut: { in: [...STATUTS_ENCAISSABLES] } },
          data: { urlPaiement: null },
        });
      }
    } catch (erreur) {
      console.error("Vérification du statut Orange Money impossible:", erreur);
    }
  }

  return db.commande.findUnique({
    where: { numero },
    include: { lignes: true },
  });
}

/**
 * Traite la notification Orange Money. Le payload officiel ne contient que
 * { status, notif_token, txnid } : on retrouve la commande par notif_token puis
 * on re-vérifie le statut auprès d'Orange avant d'encaisser.
 */
export async function traiterNotificationOrange(payload: {
  status?: string;
  notif_token?: string;
  txnid?: string;
}): Promise<{ traitee: boolean; commande?: string; statut?: string }> {
  const notifToken = payload.notif_token;
  if (!notifToken) {
    // Certaines intégrations renvoient pay_token : tentative de repli.
    return { traitee: false };
  }

  const commande = await db.commande.findFirst({
    where: { notifTokenOrange: notifToken },
    include: { lignes: true },
  });

  if (!commande) return { traitee: false };

  // Le statut notifié n'est pas une preuve suffisante : on interroge l'API.
  if (
    commande.referenceOrange &&
    commande.orderIdOrange &&
    commande.statut !== "PAYEE"
  ) {
    try {
      const resultat = await verifierStatutWebpay({
        orderId: commande.orderIdOrange,
        montant: commande.total,
        payToken: commande.referenceOrange,
      });
      if (resultat.statut === "SUCCESS") {
        const encaissement = await encaisserCommande({
          commandeId: commande.id,
          reference: resultat.txnid
            ? `OM:${resultat.txnid}`
            : commande.referenceOrange,
        });
        if (!encaissement.ok) {
          // Paiement capturé mais commande non honorée : on alerte l'atelier au
          // lieu de perdre l'information (remboursement / réapprovisionnement).
          await notifierPersonnel({
            titre: `Paiement Orange à traiter — ${commande.numero}`,
            message: `Paiement reçu mais encaissement impossible : ${encaissement.message ?? "erreur inconnue"}. Vérifier le stock et rembourser si nécessaire.`,
            lien: "/commandes-boutique",
          });
        }
      } else if (resultat.statut === "FAILED" || resultat.statut === "EXPIRED") {
        // Lien Orange expiré/échoué : on le retire pour laisser le repli USSD.
        await db.commande.updateMany({
          where: { id: commande.id, statut: { in: [...STATUTS_ENCAISSABLES] } },
          data: { urlPaiement: null },
        });
      }
      return {
        traitee: true,
        commande: commande.numero,
        statut: resultat.statut,
      };
    } catch (erreur) {
      console.error("Webhook Orange — vérification impossible:", erreur);
    }
  }

  return { traitee: true, commande: commande.numero, statut: payload.status };
}
