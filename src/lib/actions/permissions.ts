"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { exigerRole } from "./guard";
import { auth } from "@/lib/auth";
import {
  definitionsAttribuables,
  normaliserPermissions,
  permissionsEffectives,
  type PermissionsEffectives,
} from "@/lib/permissions";

/**
 * Permissions effectives d’un utilisateur (pages + tâches).
 * Accessible à l’intéressé et à l’administrateur.
 */
export async function getUserPermissions(
  userId: string,
  _role?: string
): Promise<PermissionsEffectives> {
  const session = await auth();
  const sessionUser = session?.user as { id?: string } | undefined;
  if (!sessionUser?.id) return { pages: {}, actions: {} };

  const [cible, courant] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, isActive: true, permissions: true },
    }),
    db.user.findUnique({
      where: { id: sessionUser.id },
      select: { role: true, isActive: true },
    }),
  ]);

  if (!cible?.isActive || !courant?.isActive) return { pages: {}, actions: {} };
  if (courant.role !== Role.ADMIN && sessionUser.id !== userId) {
    return { pages: {}, actions: {} };
  }

  return permissionsEffectives(cible.role, cible.permissions);
}

/**
 * Enregistre les permissions personnalisées d’un employé.
 * L’administrateur peut ouvrir ou fermer chaque page et chaque tâche.
 */
export async function updateUserPermissions(userId: string, permissions: unknown) {
  const acces = await exigerRole([Role.ADMIN], "utilisateurs.gerer");
  if (!acces.ok) return { error: acces.error };

  const cible = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
  if (!cible) return { error: "Utilisateur introuvable." };
  if (cible.role === Role.ADMIN) {
    return { error: "Le compte administrateur possède tous les droits par défaut." };
  }

  const normalisees = normaliserPermissions(permissions);
  const attribuables = definitionsAttribuables();
  const pagesAttribuables = new Set(attribuables.pages.map((definition) => definition.key));
  const actionsAttribuables = new Set(attribuables.actions.map((definition) => definition.key));

  const pages: Record<string, boolean> = {};
  const actions: Record<string, boolean> = {};

  for (const [cle, valeur] of Object.entries(normalisees.pages)) {
    if (pagesAttribuables.has(cle) && typeof valeur === "boolean") pages[cle] = valeur;
  }
  for (const [cle, valeur] of Object.entries(normalisees.actions)) {
    if (actionsAttribuables.has(cle) && typeof valeur === "boolean") actions[cle] = valeur;
  }

  await db.user.update({
    where: { id: userId },
    data: { permissions: { pages, actions } },
  });

  revalidatePath("/utilisateurs");
  revalidatePath("/", "layout");
  return { data: { success: true } };
}
