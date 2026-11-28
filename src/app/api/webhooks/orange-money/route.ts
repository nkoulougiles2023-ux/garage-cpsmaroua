import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { traiterNotificationOrange } from "@/lib/boutique/paiement";

/**
 * POST /api/webhooks/orange-money
 *
 * Deux flux utilisent ce point d'entrée :
 *
 * 1. Boutique publique (Orange Money Webpay) — payload officiel :
 *    { "status": "SUCCESS", "notif_token": "…", "txnid": "…" }
 *    Le notif_token est notre seule clé de corrélation : on retrouve la
 *    commande, puis on re-vérifie le statut auprès d'Orange avant de livrer.
 *
 * 2. Paiements internes de l'atelier — payload historique :
 *    { "status": "SUCCESS", "pay_token": "…", "order_id": "…" }
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      status?: string;
      notif_token?: string;
      txnid?: string;
      pay_token?: string;
      order_id?: string;
    };

    // ---- Flux boutique -------------------------------------------------
    if (body.notif_token) {
      const resultat = await traiterNotificationOrange({
        status: body.status,
        notif_token: body.notif_token,
        txnid: body.txnid,
      });

      console.log(
        `Orange Money webhook boutique: notif=${body.notif_token.slice(0, 10)}… → ${resultat.statut ?? body.status}`
      );

      return NextResponse.json({
        received: true,
        ...(resultat.traitee ? { commande: resultat.commande, statut: resultat.statut } : {}),
      });
    }

    // ---- Flux paiements internes (historique) --------------------------
    const { pay_token, status, order_id } = body;
    if (!order_id && !pay_token) {
      return NextResponse.json({ error: "Missing identifiers" }, { status: 400 });
    }

    const ref = order_id || pay_token;

    if (status === "SUCCESS") {
      const paiement = await db.paiement.findFirst({
        where: { referencePaiement: ref },
      });

      if (paiement) {
        await db.paiement.update({
          where: { id: paiement.id },
          data: {
            referencePaiement: `OM:${pay_token || order_id}`,
          },
        });
      }
    }

    console.log(`Orange Money webhook (paiement interne): ${ref} → ${status}`);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Orange Money webhook error:", error);
    // 500 : Orange re-tentera la notification plutôt que de perdre un paiement.
    return NextResponse.json({ received: false, error: "processing_failed" }, { status: 500 });
  }
}
