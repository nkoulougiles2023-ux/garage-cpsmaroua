import { z } from "zod";
import { estTelephoneCamerounais } from "@/lib/validators/boutique";

export const MOT_DE_PASSE_MIN = 8;

/** Mot de passe : 8 caractères minimum, au moins une lettre et un chiffre. */
export const motDePasseSchema = z
  .string()
  .min(MOT_DE_PASSE_MIN, `Mot de passe : ${MOT_DE_PASSE_MIN} caractères minimum`)
  .max(72, "Mot de passe trop long (72 caractères maximum)")
  .refine((valeur) => /[A-Za-z]/.test(valeur) && /\d/.test(valeur), {
    message: "Le mot de passe doit contenir au moins une lettre et un chiffre",
  });

const confirmation = (champ: string) =>
  z.string().min(1, "Confirmez le mot de passe");

export const inscriptionClientSchema = z
  .object({
    nom: z.string().trim().min(2, "Indiquez votre nom").max(80),
    prenom: z.string().trim().min(2, "Indiquez votre prénom").max(80),
    email: z.email("Adresse e-mail invalide").max(160),
    telephone: z
      .string()
      .trim()
      .min(8, "Numéro de téléphone requis")
      .refine((valeur) => estTelephoneCamerounais(valeur), {
        message: "Numéro invalide — ex. 6 94 44 49 35",
      }),
    motDePasse: motDePasseSchema,
    confirmation: confirmation("motDePasse"),
  })
  .refine((valeurs) => valeurs.motDePasse === valeurs.confirmation, {
    message: "Les deux mots de passe ne correspondent pas",
    path: ["confirmation"],
  });

export type InscriptionClientEntree = z.infer<typeof inscriptionClientSchema>;

export const identiteReinitialisationSchema = z.object({
  email: z.email("Adresse e-mail invalide"),
  telephone: z
    .string()
    .trim()
    .min(8, "Numéro de téléphone requis")
    .refine((valeur) => estTelephoneCamerounais(valeur), {
      message: "Numéro invalide — ex. 6 94 44 49 35",
    }),
});

export const reinitialisationSchema = z
  .object({
    jeton: z.string().min(20, "Lien de réinitialisation invalide"),
    motDePasse: motDePasseSchema,
    confirmation: confirmation("motDePasse"),
  })
  .refine((valeurs) => valeurs.motDePasse === valeurs.confirmation, {
    message: "Les deux mots de passe ne correspondent pas",
    path: ["confirmation"],
  });

export const changementMotDePasseSchema = z
  .object({
    actuel: z.string().min(1, "Saisissez votre mot de passe actuel"),
    nouveau: motDePasseSchema,
    confirmation: confirmation("nouveau"),
  })
  .refine((valeurs) => valeurs.nouveau === valeurs.confirmation, {
    message: "Les deux mots de passe ne correspondent pas",
    path: ["confirmation"],
  })
  .refine((valeurs) => valeurs.actuel !== valeurs.nouveau, {
    message: "Le nouveau mot de passe doit être différent de l'actuel",
    path: ["nouveau"],
  });

export const resetParAdminSchema = z.object({
  motDePasse: motDePasseSchema,
});
