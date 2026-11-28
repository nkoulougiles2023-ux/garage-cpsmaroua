"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

import {
  changementMotDePasseSchema,
  identiteReinitialisationSchema,
  inscriptionClientSchema,
  reinitialisationSchema,
} from "@/lib/validators/auth";
import { normaliserTelephone } from "@/lib/validators/boutique";
import {
  creerJetonReinitialisation,
  hacherMotDePasse,
  reinitialiserTentatives,
  tropDeTentatives,
  verifierJetonReinitialisation,
  verifierMotDePasse,
} from "@/lib/auth-password";

export type ResultatAuth =
  | { ok: true; message: string; jeton?: string; email?: string }
  | { ok: false; message: string; champs?: Record<string, string> };

function erreursZod(erreur: {
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>;
}): Record<string, string> {
  const champs: Record<string, string> = {};
  for (const probleme of erreur.issues) {
    const cle = String(probleme.path[0] ?? "_");
    if (!champs[cle]) champs[cle] = probleme.message;
  }
  return champs;
}

function premier(champs: Record<string, string>, repli: string): string {
  return Object.values(champs)[0] ?? repli;
}

function telephoneAffichage(telephone: string): string {
  return `+237${normaliserTelephone(telephone)}`;
}

function memesNumeros(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return normaliserTelephone(a) === normaliserTelephone(b);
}

// ------------------------------------------------------------------
// Création de compte client (site public)
// ------------------------------------------------------------------

export async function inscrireClient(donnees: unknown): Promise<ResultatAuth> {
  const analyse = inscriptionClientSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premier(champs, "Vérifiez le formulaire."), champs };
  }

  const saisie = analyse.data;
  const email = saisie.email.trim().toLowerCase();
  const telephone = telephoneAffichage(saisie.telephone);

  if (tropDeTentatives(`inscription:${telephone}`, 4, 30)) {
    return {
      ok: false,
      message:
        "Trop de tentatives de création avec ce numéro. Appelez l'atelier au 694 44 49 35.",
    };
  }

  try {
    const dejaCompte = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (dejaCompte) {
      return {
        ok: false,
        message: "Un compte existe déjà avec cet e-mail. Connectez-vous.",
        champs: { email: "E-mail déjà utilisé" },
      };
    }

    const clientExistant = await db.client.findUnique({
      where: { telephone },
      select: { id: true, userId: true },
    });

    if (clientExistant?.userId) {
      return {
        ok: false,
        message:
          "Un compte existe déjà pour ce numéro. Connectez-vous ou utilisez « Mot de passe oublié ».",
        champs: { telephone: "Numéro déjà rattaché à un compte" },
      };
    }

    const hash = await hacherMotDePasse(saisie.motDePasse);

    await db.$transaction(async (tx) => {
      const utilisateur = await tx.user.create({
        data: {
          nom: saisie.nom,
          prenom: saisie.prenom,
          email,
          telephone,
          password: hash,
          role: Role.CLIENT,
        },
      });

      if (clientExistant) {
        await tx.client.update({
          where: { id: clientExistant.id },
          data: { userId: utilisateur.id, email },
        });
      } else {
        await tx.client.create({
          data: {
            nom: saisie.nom,
            prenom: saisie.prenom,
            telephone,
            email,
            userId: utilisateur.id,
          },
        });
      }
    });

    reinitialiserTentatives(`inscription:${telephone}`);

    return {
      ok: true,
      message:
        "Compte créé. Vous pouvez dès maintenant suivre vos réparations et vos factures.",
      email,
    };
  } catch (erreur) {
    console.error("Inscription client impossible:", erreur);
    return {
      ok: false,
      message:
        "Création impossible pour le moment. Réessayez ou appelez l'atelier au 694 44 49 35.",
    };
  }
}

// ------------------------------------------------------------------
// Réinitialisation du mot de passe (vérification e-mail + téléphone enregistré)
// ------------------------------------------------------------------

export async function verifierIdentiteEtPreparerReinitialisation(
  donnees: unknown
): Promise<ResultatAuth> {
  const analyse = identiteReinitialisationSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premier(champs, "Vérifiez le formulaire."), champs };
  }

  const email = analyse.data.email.trim().toLowerCase();
  const cleRateLimit = `reinit:${email}`;
  if (tropDeTentatives(cleRateLimit, 5, 15)) {
    return {
      ok: false,
      message:
        "Trop de tentatives. Patientez quelques minutes ou appelez l'atelier au 694 44 49 35.",
    };
  }

  try {
    const utilisateur = await db.user.findUnique({
      where: { email },
      include: { client: { select: { telephone: true } } },
    });

    const correspond =
      utilisateur &&
      utilisateur.isActive &&
      (memesNumeros(utilisateur.telephone, analyse.data.telephone) ||
        memesNumeros(utilisateur.client?.telephone, analyse.data.telephone));

    if (!correspond || !utilisateur) {
      return {
        ok: false,
        message:
          "Aucun compte ne correspond à ce couple e-mail / téléphone. Vérifiez la saisie ou appelez l'atelier.",
      };
    }

    const jeton = creerJetonReinitialisation(utilisateur.id);
    reinitialiserTentatives(cleRateLimit);

    return {
      ok: true,
      message: "Identité vérifiée. Choisissez votre nouveau mot de passe.",
      jeton,
      email,
    };
  } catch (erreur) {
    console.error("Vérification de réinitialisation impossible:", erreur);
    return { ok: false, message: "Vérification impossible pour le moment. Réessayez." };
  }
}

export async function reinitialiserMotDePasse(donnees: unknown): Promise<ResultatAuth> {
  const analyse = reinitialisationSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premier(champs, "Vérifiez le formulaire."), champs };
  }

  const verification = verifierJetonReinitialisation(analyse.data.jeton);
  if (!verification) {
    return {
      ok: false,
      message:
        "Ce lien de réinitialisation a expiré ou n'est plus valide. Recommencez la procédure.",
    };
  }

  try {
    const hash = await hacherMotDePasse(analyse.data.motDePasse);
    await db.user.update({
      where: { id: verification.userId },
      data: { password: hash },
    });
    return {
      ok: true,
      message: "Mot de passe mis à jour. Vous pouvez vous connecter.",
    };
  } catch (erreur) {
    console.error("Réinitialisation impossible:", erreur);
    return {
      ok: false,
      message: "Mise à jour impossible. Recommencez la procédure ou appelez l'atelier.",
    };
  }
}

// ------------------------------------------------------------------
// Changement de mot de passe (connecté)
// ------------------------------------------------------------------

export async function changerMotDePasse(donnees: unknown): Promise<ResultatAuth> {
  const session = await auth();
  const utilisateurSession = session?.user as { id?: string } | undefined;
  if (!utilisateurSession?.id) {
    return { ok: false, message: "Session expirée. Reconnectez-vous." };
  }

  const analyse = changementMotDePasseSchema.safeParse(donnees);
  if (!analyse.success) {
    const champs = erreursZod(analyse.error);
    return { ok: false, message: premier(champs, "Vérifiez le formulaire."), champs };
  }

  try {
    const utilisateur = await db.user.findUnique({
      where: { id: utilisateurSession.id },
      select: { password: true },
    });
    if (!utilisateur) return { ok: false, message: "Compte introuvable." };

    const actuelCorrect = await verifierMotDePasse(
      analyse.data.actuel,
      utilisateur.password
    );
    if (!actuelCorrect) {
      return {
        ok: false,
        message: "Mot de passe actuel incorrect.",
        champs: { actuel: "Mot de passe actuel incorrect" },
      };
    }

    const hash = await hacherMotDePasse(analyse.data.nouveau);
    await db.user.update({
      where: { id: utilisateurSession.id },
      data: { password: hash },
    });

    return { ok: true, message: "Mot de passe modifié." };
  } catch (erreur) {
    console.error("Changement de mot de passe impossible:", erreur);
    return { ok: false, message: "Modification impossible pour le moment." };
  }
}
