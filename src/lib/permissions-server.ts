import { db } from "@/lib/db";
import { permissionsEffectives, type PermissionsEffectives } from "@/lib/permissions";

/**
 * Charge les permissions effectives d’un compte actif.
 * Utilisé par le layout (garde de page) et par les gardes de server actions.
 */
export async function chargerPermissionsUtilisateur(
  userId: string,
  role: string
): Promise<{ role: string; permissions: PermissionsEffectives } | null> {
  const utilisateur = await db.user.findUnique({
    where: { id: userId },
    select: { role: true, isActive: true, permissions: true },
  });

  if (!utilisateur?.isActive) return null;

  return {
    role: utilisateur.role,
    permissions: permissionsEffectives(utilisateur.role, utilisateur.permissions),
  };
}
