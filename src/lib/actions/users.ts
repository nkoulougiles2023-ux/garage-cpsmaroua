"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { hacherMotDePasse } from "@/lib/auth-password";
import { resetParAdminSchema } from "@/lib/validators/auth";

export async function getUsers() {
  return db.user.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUser(data: {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone: string;
  role: Role;
}) {
  const existing = await db.user.findUnique({ where: { email: data.email } });
  if (existing) return { error: "Cet email existe déjà" };

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const user = await db.user.create({
    data: { ...data, password: hashedPassword },
  });

  if (data.role === Role.CLIENT) {
    await db.client.create({
      data: {
        nom: data.nom,
        prenom: data.prenom,
        telephone: data.telephone,
        email: data.email,
        userId: user.id,
      },
    });
  }

  revalidatePath("/utilisateurs");
  return { data: user };
}

export async function toggleUserActive(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "Utilisateur non trouvé" };

  await db.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
  });

  revalidatePath("/utilisateurs");
  return { data: { success: true } };
}

/**
 * Réinitialisation du mot de passe par un administrateur (jamais par un autre rôle).
 * Le mot de passe est haché avant stockage ; l'utilisateur pourra le changer
 * depuis « Mon compte ».
 */
export async function reinitialiserMotDePasseUtilisateur(
  userId: string,
  donnees: unknown
) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") return { error: "Non autorisé" };

  const analyse = resetParAdminSchema.safeParse(donnees);
  if (!analyse.success) {
    return { error: analyse.error.issues[0]?.message ?? "Mot de passe invalide" };
  }

  const cible = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!cible) return { error: "Utilisateur non trouvé" };

  const hash = await hacherMotDePasse(analyse.data.motDePasse);
  await db.user.update({ where: { id: userId }, data: { password: hash } });

  revalidatePath("/utilisateurs");
  return { data: { success: true } };
}
