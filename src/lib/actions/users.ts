"use server";

import { db } from "@/lib/db";
import { Prisma, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { hacherMotDePasse } from "@/lib/auth-password";
import { resetParAdminSchema } from "@/lib/validators/auth";
import { exigerRole } from "./guard";
import { estTelephoneCamerounais, normaliserTelephone } from "@/lib/validators/boutique";

/** Liste des comptes — réservée à l'administration, sans hash de mot de passe. */
export async function getUsers() {
  const acces = await exigerRole([Role.ADMIN]);
  if (!acces.ok) return [];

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
      client: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/** Création d'un compte par l'administrateur (e-mail normalisé, mot de passe haché). */
export async function createUser(data: {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone: string;
  role: Role;
}) {
  const acces = await exigerRole([Role.ADMIN]);
  if (!acces.ok) return { error: acces.error };

  const nom = String(data.nom ?? "").trim();
  const prenom = String(data.prenom ?? "").trim();
  const email = String(data.email ?? "").trim().toLowerCase();
  const telephone = String(data.telephone ?? "").trim();
  const motDePasse = String(data.password ?? "");
  const rolesValides: Role[] = ["ADMIN", "RECEPTIONNISTE", "MAGASINIER", "CONTROLEUR", "CLIENT"];

  if (nom.length < 2 || prenom.length < 2) return { error: "Nom et prénom requis" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Adresse e-mail invalide" };
  if (!estTelephoneCamerounais(telephone)) return { error: "Numéro de téléphone invalide" };
  if (!rolesValides.includes(data.role)) return { error: "Rôle invalide" };
  if (
    motDePasse.length < 8 ||
    motDePasse.length > 72 ||
    !/[A-Za-z]/.test(motDePasse) ||
    !/\d/.test(motDePasse)
  ) {
    return { error: "Mot de passe : 8 caractères minimum, une lettre et un chiffre" };
  }

  const hash = await hacherMotDePasse(motDePasse);

  try {
    const utilisateur = await db.$transaction(async (tx) => {
      const cree = await tx.user.create({
        data: {
          nom,
          prenom,
          email,
          telephone,
          password: hash,
          role: data.role,
        },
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
      });

      if (data.role === Role.CLIENT) {
        await tx.client.create({
          data: {
            nom,
            prenom,
            telephone: normaliserTelephone(telephone),
            email,
            userId: cree.id,
          },
        });
      }

      return cree;
    });

    revalidatePath("/utilisateurs");
    return { data: utilisateur };
  } catch (erreur) {
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
      const champ = String(erreur.meta?.target ?? "");
      if (champ.includes("email")) return { error: "Cet e-mail est déjà utilisé" };
      if (champ.includes("telephone")) return { error: "Ce numéro de téléphone est déjà utilisé" };
      return { error: "Compte déjà existant (e-mail ou téléphone)" };
    }
    console.error("Création d'utilisateur impossible:", erreur);
    return { error: "Création impossible (erreur base de données)" };
  }
}

export async function toggleUserActive(userId: string) {
  const acces = await exigerRole([Role.ADMIN]);
  if (!acces.ok) return { error: acces.error };
  if (userId === acces.userId) {
    return { error: "Vous ne pouvez pas désactiver votre propre compte" };
  }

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
 */
export async function reinitialiserMotDePasseUtilisateur(
  userId: string,
  donnees: unknown
) {
  const acces = await exigerRole([Role.ADMIN]);
  if (!acces.ok) return { error: acces.error };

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
