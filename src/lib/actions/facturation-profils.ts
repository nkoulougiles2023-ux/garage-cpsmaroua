"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { ModeleFacture, Role, TypeClientFacturation } from "@prisma/client";
import { exigerPage, exigerRole } from "./guard";

const GESTION: Role[] = [Role.ADMIN, Role.CONTROLEUR];
const TYPES_CLIENT: TypeClientFacturation[] = ["PARTICULIER", "ENTREPRISE", "ONG", "ADMINISTRATION"];
const MODELES: ModeleFacture[] = ["STANDARD", "PROFORMA"];
const TVA_POSSIBLES = [0, 19.25];
const RETENUES_POSSIBLES = [0, 2.2, 5.5];
const FORMULES = ["STANDARD", "IR_NET", "TTC_AIR", "TVA_IR", "TVA_AIR_NET", "HT_SERVICES"];

export async function getClientsFacturation() {
  const acces = await exigerPage("/facturation-modeles");
  if (!acces.ok) return [];

  return db.client.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      telephone: true,
      typeClient: true,
      modeleFacture: true,
      prefixeFacture: true,
      modeleNumero: true,
      compteurFacture: true,
      doitMentions: true,
      tvaPourcent: true,
      retenuePourcent: true,
      libelleRetenue: true,
      afficherServices: true,
      modePaiement: true,
      delaiPaiement: true,
      garantie: true,
      attestationServicesFaits: true,
      afficherDetail: true,
      formuleFacturation: true,
      _count: { select: { factures: true } },
    },
    orderBy: [{ nom: "asc" }, { prenom: "asc" }],
    take: 500,
  });
}

export type ProfilFacturationClient = Awaited<ReturnType<typeof getClientsFacturation>>[number];

export async function enregistrerProfilFacturation(clientId: string, donnees: unknown) {
  const acces = await exigerRole(GESTION);
  if (!acces.ok) return { error: acces.error };

  const d = (donnees ?? {}) as Record<string, unknown>;
  const texte = (valeur: unknown, max = 200) => String(valeur ?? "").trim().slice(0, max);

  const typeClient = TYPES_CLIENT.includes(d.typeClient as TypeClientFacturation)
    ? (d.typeClient as TypeClientFacturation)
    : null;
  if (!typeClient) return { error: "Type de client invalide." };

  const modeleFacture = MODELES.includes(d.modeleFacture as ModeleFacture)
    ? (d.modeleFacture as ModeleFacture)
    : null;
  if (!modeleFacture) return { error: "Modèle de facture invalide." };

  const tvaPourcent = Number(d.tvaPourcent ?? 0);
  if (!TVA_POSSIBLES.includes(tvaPourcent)) {
    return { error: "Taux de TVA invalide (0 ou 19,25 %)." };
  }
  const retenuePourcent = Number(d.retenuePourcent ?? 0);
  if (!RETENUES_POSSIBLES.includes(retenuePourcent)) {
    return { error: "Retenue invalide (0, 2,2 % ou 5,5 %)." };
  }

  const prefixeFacture = texte(d.prefixeFacture, 24).toUpperCase().replace(/[^A-Z0-9-]/g, "") || null;
  let modeleNumero = texte(d.modeleNumero, 80) || null;
  if (modeleNumero) {
    if (!/\{seq\d*\}|\{seq\}/.test(modeleNumero)) {
      return { error: "Le modèle de numéro doit contenir {seq}, {seq3} ou {seq4}." };
    }
    if (prefixeFacture && !modeleNumero.includes("{prefixe}")) {
      modeleNumero = "{prefixe}/" + modeleNumero;
    }
  }
  if (prefixeFacture && !modeleNumero) {
    modeleNumero = "{seq3}/{prefixe}/CPS/{yy}";
  }
  if (modeleNumero && modeleNumero.includes("{prefixe}") && !prefixeFacture) {
    return { error: "Le modèle de numéro contient {prefixe} : renseignez le préfixe du client." };
  }

  const formuleFacturation = FORMULES.includes(String(d.formuleFacturation ?? ""))
    ? String(d.formuleFacturation)
    : "STANDARD";

  const client = await db.client.findUnique({ where: { id: clientId }, select: { id: true } });
  if (!client) return { error: "Client introuvable." };

  try {
    await db.client.update({
      where: { id: clientId },
      data: {
        typeClient,
        modeleFacture,
        prefixeFacture,
        modeleNumero,
        doitMentions: texte(d.doitMentions, 1200) || null,
        tvaPourcent: tvaPourcent > 0 ? tvaPourcent : null,
        retenuePourcent: retenuePourcent > 0 ? retenuePourcent : null,
        libelleRetenue: retenuePourcent > 0 ? texte(d.libelleRetenue, 12) || "IR" : null,
        afficherServices: Boolean(d.afficherServices),
        modePaiement: texte(d.modePaiement, 120) || null,
        delaiPaiement: texte(d.delaiPaiement, 60) || null,
        garantie: texte(d.garantie, 200) || null,
        attestationServicesFaits: Boolean(d.attestationServicesFaits),
        afficherDetail: Boolean(d.afficherDetail),
        formuleFacturation,
      },
    });
    revalidatePath("/facturation-modeles");
    revalidatePath("/factures");
    return { data: { success: true } };
  } catch (erreur) {
    console.error("Enregistrement du profil de facturation impossible:", erreur);
    return { error: "Enregistrement impossible (erreur base de données)." };
  }
}
