import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";

/**
 * Garde d'autorisation pour les server actions.
 * Les actions Next.js sont des points d'entrée HTTP : la garde de page ne suffit pas.
 * Le rôle est relu en base (le JWT peut être périmé après un changement de rôle).
 */
export type Acces =
  | { ok: true; userId: string; role: Role }
  | { ok: false; error: string };

export async function exigerRole(roles: Role[]): Promise<Acces> {
  const session = await auth();
  const utilisateur = session?.user as { id?: string } | undefined;
  if (!utilisateur?.id) return { ok: false, error: "Non autorisé" };

  const enBase = await db.user.findUnique({
    where: { id: utilisateur.id },
    select: { id: true, role: true, isActive: true },
  });

  if (!enBase || !enBase.isActive) {
    return { ok: false, error: "Compte désactivé ou introuvable" };
  }
  if (!roles.includes(enBase.role)) {
    return { ok: false, error: "Action non autorisée pour ce rôle" };
  }

  return { ok: true, userId: enBase.id, role: enBase.role };
}

/** Personnel de l'atelier (hors client). */
export const PERSONNEL: Role[] = [Role.ADMIN, Role.RECEPTIONNISTE, Role.MAGASINIER, Role.CONTROLEUR];

/** Personnes autorisées à encaisser / enregistrer des paiements. */
export const CAISSE: Role[] = [Role.ADMIN, Role.RECEPTIONNISTE, Role.CONTROLEUR];

/** Signature d'image (data URL PNG) : format et taille bornés. */
export function signatureValide(signature: unknown): signature is string {
  if (typeof signature !== "string") return false;
  if (!signature.startsWith("data:image/")) return false;
  if (signature.length < 100) return false;
  if (signature.length > 800_000) return false; // ~600 Ko de données binaires
  return true;
}
