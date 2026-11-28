import { z } from "zod";

/**
 * Numéro camerounais : 6XXXXXXXX ou 2XXXXXXXX, avec ou sans +237.
 * On accepte aussi les numéros saisis avec espaces, points ou tirets.
 */
export function normaliserTelephone(valeur: string): string {
  const compresse = valeur.replace(/[\s.\-()]/g, "");
  if (compresse.startsWith("+237")) return compresse.slice(4);
  if (compresse.startsWith("237") && compresse.length > 9) return compresse.slice(3);
  return compresse;
}

export function estTelephoneCamerounais(valeur: string): boolean {
  const numero = normaliserTelephone(valeur);
  return /^[62]\d{8}$/.test(numero);
}

const telephone = z
  .string()
  .trim()
  .min(8, "Numéro de téléphone requis")
  .refine((v) => estTelephoneCamerounais(v), {
    message: "Numéro invalide — ex. 6 94 44 49 35",
  });

const emailOptionnel = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : undefined))
  .refine((v) => v === undefined || z.email().safeParse(v).success, {
    message: "Adresse e-mail invalide",
  });

export const demandeDevisSchema = z.object({
  nom: z.string().trim().min(2, "Indiquez votre nom").max(80, "Nom trop long"),
  telephone,
  email: emailOptionnel,
  service: z.string().trim().max(80).optional(),
  vehicule: z.string().trim().max(120).optional(),
  message: z.string().trim().max(800, "Message trop long").optional(),
  /** Champ piège anti-spam : doit rester vide. */
  siteWeb: z.string().max(0).optional(),
});

export type DemandeDevisEntree = z.infer<typeof demandeDevisSchema>;

export const ligneCommandeSchema = z.object({
  pieceId: z.string().min(1),
  quantite: z.number().int().min(1, "Quantité minimale : 1").max(20, "Quantité maximale : 20"),
});

export const commandeSchema = z
  .object({
    nomClient: z.string().trim().min(2, "Indiquez votre nom").max(80, "Nom trop long"),
    telephone,
    email: emailOptionnel,
    modePaiement: z.enum(["ORANGE_MONEY", "RETRAIT_ATELIER"]),
    livraison: z.enum(["RETRAIT", "MAROUA"]),
    ville: z.string().trim().max(80).optional(),
    adresse: z.string().trim().max(200).optional(),
    note: z.string().trim().max(500).optional(),
    lignes: z.array(ligneCommandeSchema).min(1, "Votre panier est vide").max(20, "Trop de lignes"),
  })
  .superRefine((valeurs, contexte) => {
    if (valeurs.livraison === "MAROUA" && (!valeurs.adresse || valeurs.adresse.length < 5)) {
      contexte.addIssue({
        code: "custom",
        path: ["adresse"],
        message: "Indiquez un quartier ou un lieu de livraison à Maroua",
      });
    }
  });

export type CommandeEntree = z.infer<typeof commandeSchema>;

export const declarationPaiementSchema = z.object({
  numero: z.string().trim().regex(/^CMD-\d{4}-[A-Z0-9]{4,8}$/, "Référence de commande invalide"),
  reference: z
    .string()
    .trim()
    .min(4, "Saisissez la référence de la transaction Orange Money")
    .max(64, "Référence trop longue"),
});

export const annulationSchema = z.object({
  commandeId: z.string().min(1),
  motif: z.string().trim().max(300).optional(),
});
