import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import {
  ACTION_PAR_DEFAUT,
  normaliserPermissions,
  pageAutorisee,
  permissionsEffectives,
} from "@/lib/permissions";
import { trouverPage } from "@/lib/permissions";

/**
 * Garde d'autorisation pour les server actions.
 * Les actions Next.js sont des points d'entrée HTTP : la garde de page ne suffit pas.
 * Le rôle est relu en base (le JWT peut être périmé après un changement de rôle).
 * Une permission de tâche permet à l'administrateur d'autoriser un employé
 * au-delà de son rôle de base, ou de lui retirer une tâche autorisée par son rôle.
 */
export type Acces =
  | { ok: true; userId: string; role: Role }
  | { ok: false; error: string };

export async function exigerRole(roles: Role[], permission?: string): Promise<Acces> {
  const session = await auth();
  const utilisateur = session?.user as { id?: string } | undefined;
  if (!utilisateur?.id) return { ok: false, error: "Non autorisé" };

  const enBase = await db.user.findUnique({
    where: { id: utilisateur.id },
    select: { id: true, role: true, isActive: true, permissions: true },
  });

  if (!enBase || !enBase.isActive) {
    return { ok: false, error: "Compte désactivé ou introuvable" };
  }
  if (enBase.role === Role.ADMIN) {
    return { ok: true, userId: enBase.id, role: enBase.role };
  }

  const roleAutorise = roles.includes(enBase.role);

  if (permission) {
    const definition = ACTION_PAR_DEFAUT.get(permission);
    if (!definition || definition.adminOnly) {
      return { ok: false, error: "Action non autorisée" };
    }

    const stockees = normaliserPermissions(enBase.permissions);
    const explicite = stockees.actions[permission];

    if (explicite === false) return { ok: false, error: "Action non autorisée pour cet utilisateur" };
    if (explicite === true) return { ok: true, userId: enBase.id, role: enBase.role };
    if (!roleAutorise) return { ok: false, error: "Action non autorisée pour ce rôle" };
  } else if (!roleAutorise) {
    return { ok: false, error: "Action non autorisée pour ce rôle" };
  }

  const permissions = permissionsEffectives(enBase.role, enBase.permissions);
  if (permission && !permissions.actions[permission]) {
    return { ok: false, error: "Permission de tâche désactivée" };
  }

  return { ok: true, userId: enBase.id, role: enBase.role };
}

/**
 * Garde de lecture pour les server actions qui alimentent une page.
 * Elle applique la même permission de page que la navigation, y compris
 * lorsqu’un administrateur a ouvert la page à un rôle différent.
 */
export async function exigerPage(pathname: string): Promise<Acces> {
  const session = await auth();
  const utilisateur = session?.user as { id?: string } | undefined;
  if (!utilisateur?.id) return { ok: false, error: "Non autorisé" };

  const enBase = await db.user.findUnique({
    where: { id: utilisateur.id },
    select: { id: true, role: true, isActive: true, permissions: true },
  });
  if (!enBase || !enBase.isActive) {
    return { ok: false, error: "Compte désactivé ou introuvable" };
  }

  const permissions = permissionsEffectives(enBase.role, enBase.permissions);
  if (!pageAutorisee(enBase.role, permissions, pathname)) {
    return { ok: false, error: "Page non autorisée pour cet utilisateur" };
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
