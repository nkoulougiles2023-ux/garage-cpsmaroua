import { z } from "zod";

export const clientSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  prenom: z.string().min(1, "Le prénom est requis"),
  telephone: z.string().min(9, "Numéro de téléphone invalide"),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  adresse: z.string().optional(),
});

/** Mise à jour d’un client existant : le prénom et l’e-mail restent facultatifs. */
export const clientModificationSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis"),
  prenom: z.string().trim().optional().default(""),
  telephone: z.string().trim().min(9, "Numéro de téléphone invalide"),
  email: z.string().trim().email("Email invalide").optional().or(z.literal("")),
  adresse: z.string().trim().optional().default(""),
});

export type ClientFormData = z.infer<typeof clientSchema>;
