/**
 * Client Orange Money Web Payment (Webpay) — serveur uniquement.
 *
 * Contrat vérifié (doc officielle Orange Money WebPay + intégrateurs Cameroun) :
 * - Production Cameroun :  https://api.orange.com/orange-money-webpay/cm/v1
 * - Sandbox / DEV      :  https://api.orange.com/orange-money-webpay/dev/v1
 * - Devise production  :  XAF (la sandbox utilise OUV)
 * - OAuth 2 :           POST https://api.orange.com/oauth/v3/token
 * - Création :          POST {base}/webpayment  -> pay_token, payment_url, notif_token
 * - Statut :            POST {base}/transactionstatus { order_id, amount, pay_token }
 *                        -> INITIATED | PENDING | EXPIRED | SUCCESS | FAILED
 * - Notification :      { status, notif_token, txnid } (pas de signature, pas d'order_id)
 *
 * Les URLs et la devise sont configurables par variables d'environnement :
 * ORANGE_MONEY_BASE_URL, ORANGE_MONEY_TOKEN_URL, ORANGE_MONEY_CURRENCY,
 * ORANGE_MONEY_MERCHANT_KEY, ORANGE_MONEY_AUTH_HEADER (base64 client_id:client_secret).
 */

export type StatutWebpay = "INITIATED" | "PENDING" | "EXPIRED" | "SUCCESS" | "FAILED" | "NOT_FOUND";

export type CreationPaiementWebpay = {
  payToken: string;
  paymentUrl: string;
  notifToken: string;
  orderId: string;
  montant: number;
  devise: string;
};

type ReponseCreation = {
  status?: number | string;
  message?: string;
  pay_token?: string;
  payment_url?: string;
  notif_token?: string;
};

type ReponseStatut = {
  status?: string;
  order_id?: string;
  txnid?: string;
  message?: string;
};

function baseUrl(): string {
  return (
    process.env.ORANGE_MONEY_BASE_URL ||
    "https://api.orange.com/orange-money-webpay/cm/v1"
  ).replace(/\/+$/, "");
}

function devise(): string {
  if (process.env.ORANGE_MONEY_CURRENCY) return process.env.ORANGE_MONEY_CURRENCY;
  // La sandbox Orange utilise OUV, la production la devise du pays.
  return /\/dev(\/|$)/.test(baseUrl()) ? "OUV" : "XAF";
}

function enteteAuth(): string {
  const direct = process.env.ORANGE_MONEY_AUTH_HEADER;
  if (direct && direct.trim().length > 0) return direct.trim();
  const id = process.env.ORANGE_MONEY_CLIENT_ID;
  const secret = process.env.ORANGE_MONEY_CLIENT_SECRET;
  if (id && secret) return Buffer.from(`${id}:${secret}`).toString("base64");
  return "";
}

function cleMarand(): string {
  return process.env.ORANGE_MONEY_MERCHANT_KEY || "";
}

/** Vrai lorsque les identifiants marchand Webpay sont présents. */
export function orangeMoneyConfigure(): boolean {
  return Boolean(cleMarand() && enteteAuth());
}

let cacheJeton: { jeton: string; expireA: number } | null = null;

async function jetonAcces(forcer = false): Promise<string> {
  const maintenant = Date.now();
  if (!forcer && cacheJeton && maintenant < cacheJeton.expireA) return cacheJeton.jeton;

  const urlJeton =
    process.env.ORANGE_MONEY_TOKEN_URL || "https://api.orange.com/oauth/v3/token";

  const reponse = await fetch(urlJeton, {
    method: "POST",
    headers: {
      Authorization: `Basic ${enteteAuth()}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });

  if (!reponse.ok) {
    const texte = await reponse.text().catch(() => "");
    throw new Error(`Orange Money — authentification refusée (${reponse.status}) ${texte.slice(0, 200)}`);
  }

  const donnees = (await reponse.json()) as { access_token?: string; expires_in?: string | number };
  if (!donnees.access_token) {
    throw new Error("Orange Money — réponse d'authentification invalide");
  }

  // La doc WebPay annonce ~90 jours, d'autres offres 3600 s : on lit expires_in.
  const duree = Number(donnees.expires_in) > 0 ? Number(donnees.expires_in) : 3600;
  cacheJeton = {
    jeton: donnees.access_token,
    expireA: Date.now() + Math.max(duree - 60, 30) * 1000,
  };
  return donnees.access_token;
}

async function poster<T>(chemin: string, corps: unknown): Promise<T> {
  const envoyer = (jeton: string) =>
    fetch(`${baseUrl()}${chemin}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jeton}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(corps),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });

  let reponse = await envoyer(await jetonAcces());
  if (reponse.status === 401) {
    reponse = await envoyer(await jetonAcces(true));
  }

  const texte = await reponse.text();
  let donnees: unknown = null;
  try {
    donnees = texte ? JSON.parse(texte) : null;
  } catch {
    donnees = null;
  }

  if (!reponse.ok) {
    throw new Error(
      `Orange Money ${chemin} — erreur ${reponse.status} : ${texte.slice(0, 300)}`
    );
  }

  return donnees as T;
}

/**
 * Crée une demande de paiement Webpay. `orderId` doit être unique et ≤ 30
 * caractères : on utilise le numéro de commande (CMD-AAAA-XXXXXX).
 */
export async function creerPaiementWebpay(params: {
  orderId: string;
  montant: number;
  referenceMarchand: string;
  returnUrl: string;
  cancelUrl: string;
  notifUrl: string;
}): Promise<CreationPaiementWebpay> {
  if (!orangeMoneyConfigure()) {
    throw new Error("Orange Money Webpay n'est pas configuré");
  }
  if (!Number.isInteger(params.montant) || params.montant <= 0) {
    throw new Error("Montant Orange Money invalide (entier XAF attendu)");
  }

  const orderId = params.orderId.slice(0, 30);
  const donnees = await poster<ReponseCreation>("/webpayment", {
    merchant_key: cleMarand(),
    currency: devise(),
    order_id: orderId,
    amount: params.montant,
    return_url: params.returnUrl.slice(0, 120),
    cancel_url: params.cancelUrl.slice(0, 120),
    notif_url: params.notifUrl.slice(0, 120),
    lang: "fr",
    reference: params.referenceMarchand.slice(0, 30),
  });

  if (!donnees?.pay_token || !donnees?.payment_url) {
    throw new Error(
      `Orange Money — réponse de paiement incomplète : ${JSON.stringify(donnees).slice(0, 200)}`
    );
  }

  return {
    payToken: donnees.pay_token,
    paymentUrl: donnees.payment_url,
    notifToken: donnees.notif_token ?? "",
    orderId,
    montant: params.montant,
    devise: devise(),
  };
}

export async function verifierStatutWebpay(params: {
  orderId: string;
  montant: number;
  payToken: string;
}): Promise<{ statut: StatutWebpay; txnid?: string; message?: string }> {
  const donnees = await poster<ReponseStatut>("/transactionstatus", {
    order_id: params.orderId,
    amount: params.montant,
    pay_token: params.payToken,
  });

  const statut = (donnees?.status ?? "NOT_FOUND").toUpperCase();
  const autorise: StatutWebpay[] = [
    "INITIATED",
    "PENDING",
    "EXPIRED",
    "SUCCESS",
    "FAILED",
    "NOT_FOUND",
  ];

  return {
    statut: (autorise.includes(statut as StatutWebpay) ? statut : "FAILED") as StatutWebpay,
    txnid: donnees?.txnid,
    message: donnees?.message,
  };
}
