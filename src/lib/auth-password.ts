import crypto from "node:crypto";
import bcrypt from "bcryptjs";

/**
 * Hachage des mots de passe (bcrypt, coût 12 — même réglage que l'existant).
 */
export async function hacherMotDePasse(motDePasse: string): Promise<string> {
  return bcrypt.hash(motDePasse, 12);
}

export async function verifierMotDePasse(
  motDePasse: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(motDePasse, hash);
}

function secret(): string {
  return (
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    "cps-maroua-dev-secret"
  );
}

/**
 * Jeton de réinitialisation signé (HMAC SHA-256), valable 20 minutes.
 * Format : base64url( userId.expiration.signature ).
 * Aucune base nécessaire : la signature et l'expiration sont vérifiées à l'usage.
 */
export function creerJetonReinitialisation(userId: string, dureeMinutes = 20): string {
  const expiration = Date.now() + dureeMinutes * 60 * 1000;
  const contenu = `${userId}.${expiration}`;
  const signature = crypto
    .createHmac("sha256", secret())
    .update(contenu)
    .digest("base64url");
  return Buffer.from(`${contenu}.${signature}`, "utf8").toString("base64url");
}

export function verifierJetonReinitialisation(
  jeton: string
): { userId: string } | null {
  try {
    const brut = Buffer.from(jeton, "base64url").toString("utf8");
    const morceaux = brut.split(".");
    if (morceaux.length !== 3) return null;
    const [userId, expirationTexte, signature] = morceaux;
    if (!userId || !/^\d+$/.test(expirationTexte)) return null;

    const expiration = Number(expirationTexte);
    if (!Number.isFinite(expiration) || expiration < Date.now()) return null;

    const attendu = crypto
      .createHmac("sha256", secret())
      .update(`${userId}.${expirationTexte}`)
      .digest("base64url");

    const a = Buffer.from(signature);
    const b = Buffer.from(attendu);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    return { userId };
  } catch {
    return null;
  }
}

/**
 * Limitation en mémoire des tentatives (par instance serverless).
 * Suffisant contre les essais en rafale sur une même instance.
 */
const tentatives = new Map<string, { nombre: number; jusqua: number }>();

export function tropDeTentatives(cle: string, maximum = 6, fenetreMinutes = 10): boolean {
  const maintenant = Date.now();
  const entree = tentatives.get(cle);
  if (!entree || entree.jusqua < maintenant) {
    tentatives.set(cle, { nombre: 1, jusqua: maintenant + fenetreMinutes * 60 * 1000 });
    return false;
  }
  entree.nombre += 1;
  return entree.nombre > maximum;
}

export function reinitialiserTentatives(cle: string): void {
  tentatives.delete(cle);
}
