import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { getUnreadCount } from "@/lib/actions/notifications";
import { chargerPermissionsUtilisateur } from "@/lib/permissions-server";
import { pageAutorisee, permissionsEffectives } from "@/lib/permissions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/connexion");

  const role = (session.user as any).role as string;
  const userId = (session.user as any).id as string;
  const userName = session.user.name ?? "Utilisateur";

  // Le JWT vit 8 h : on vérifie que le compte existe toujours et n'a pas été
  // désactivé entre-temps (départ d'un employé, compte suspendu).
  const compte = await db.user.findUnique({
    where: { id: userId },
    select: { isActive: true, role: true },
  });
  if (!compte || !compte.isActive) {
    redirect("/connexion?compte=indisponible");
  }
  const roleCourant = compte.role as string;
  const pathname = (await headers()).get("x-pathname") ?? "";

  const permissions =
    roleCourant === "ADMIN"
      ? permissionsEffectives("ADMIN", {})
      : (await chargerPermissionsUtilisateur(userId, roleCourant))?.permissions;

  if (!permissions) {
    redirect("/connexion?compte=indisponible");
  }

  // Garde centrale : une URL non autorisée est bloquée même si elle est saisie à la main.
  if (pathname && !pageAutorisee(roleCourant, permissions, pathname)) {
    redirect("/non-autorise");
  }

  const notificationCount = await getUnreadCount();

  return (
    <>
      <AppShell userName={userName} role={roleCourant} permissions={permissions} notificationCount={notificationCount} userId={userId}>
        {children}
      </AppShell>
      <Toaster position="top-right" richColors />
    </>
  );
}
