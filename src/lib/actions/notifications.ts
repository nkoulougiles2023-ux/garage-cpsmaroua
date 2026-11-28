"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getNotifications() {
  const session = await auth();
  if (!session?.user) return [];

  return db.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function getUnreadCount() {
  const session = await auth();
  if (!session?.user) return 0;

  return db.notification.count({
    where: { userId: session.user.id, lu: false },
  });
}

export async function markAsRead(notificationId: string) {
  const session = await auth();
  if (!session?.user) return;

  // Scopé à l'utilisateur : on ne peut pas marquer lue la notification d'un autre.
  await db.notification.updateMany({
    where: { id: notificationId, userId: session.user.id },
    data: { lu: true },
  });
  revalidatePath("/");
}

export async function markAllAsRead() {
  const session = await auth();
  if (!session?.user) return;

  await db.notification.updateMany({
    where: { userId: session.user.id, lu: false },
    data: { lu: true },
  });
  revalidatePath("/");
}

const nettoyerTexte = (valeur: string) => valeur.replace(/[\u202F\u00A0]/g, " ");

export async function createNotificationForRole(
  role: string,
  titre: string,
  message: string,
  lien?: string
) {
  const acces = await auth();
  const roleAppelant = (acces?.user as { role?: string } | undefined)?.role;
  if (!roleAppelant || roleAppelant === "CLIENT") return;

  const users = await db.user.findMany({
    where: { role: role as any, isActive: true },
    select: { id: true },
  });

  if (users.length === 0) return;

  await db.notification.createMany({
    data: users.map((u) => ({
      userId: u.id,
      titre: nettoyerTexte(titre),
      message: nettoyerTexte(message),
      lien,
    })),
  });
}

export async function createNotificationForAllStaff(
  titre: string,
  message: string,
  lien?: string,
  excludeUserId?: string
) {
  const acces = await auth();
  const roleAppelant = (acces?.user as { role?: string } | undefined)?.role;
  if (!roleAppelant || roleAppelant === "CLIENT") return;

  const users = await db.user.findMany({
    where: {
      isActive: true,
      role: { in: ["ADMIN", "CONTROLEUR", "RECEPTIONNISTE", "MAGASINIER"] as any },
      ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
    },
    select: { id: true },
  });

  if (users.length === 0) return;

  await db.notification.createMany({
    data: users.map((u) => ({
      userId: u.id,
      titre: nettoyerTexte(titre),
      message: nettoyerTexte(message),
      lien,
    })),
  });
}
