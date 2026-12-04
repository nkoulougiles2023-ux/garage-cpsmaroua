import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { chargerPermissionsUtilisateur } from "@/lib/permissions-server";
import { trouverPage } from "@/lib/permissions";

export async function getSession() {
  return await auth();
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) redirect("/connexion");
  return session;
}

/**
 * Garde des pages. En plus du rôle, elle applique les permissions personnalisées :
 * l’administrateur peut ouvrir une page à un employé hors de son rôle de base,
 * ou la lui retirer.
 */
export async function requireRole(allowedRoles: Role[]) {
  const session = await requireAuth();
  const role = (session.user as any).role as Role;
  const userId = (session.user as any).id as string;

  const acces = await chargerPermissionsUtilisateur(userId, role);
  if (!acces) redirect("/connexion?compte=indisponible");

  const pathname = (await headers()).get("x-pathname") ?? "";
  const definition = pathname ? trouverPage(pathname) : undefined;
  const permissionPage = definition
    ? acces.permissions.pages[definition.key] === true
    : allowedRoles.includes(role);

  if (definition) {
    if (definition.adminOnly && role !== "ADMIN") redirect("/non-autorise");
    if (acces.permissions.pages[definition.key] === false) redirect("/non-autorise");
  }

  if (permissionPage) return session;
  if (allowedRoles.includes(role)) return session;

  redirect("/non-autorise");
}

