"use server";

import { db } from "@/lib/db";
import { Section, StatutPanne } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { exigerRole } from "./guard";

/** Attribution d'une panne à une section et à un mécanicien (chef d'atelier). */
export async function assignPanne(panneId: string, section: Section, mecanicienNom: string) {
  const acces = await exigerRole(["ADMIN", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  if (!mecanicienNom || mecanicienNom.trim().length < 2) {
    return { error: "Nom du mécanicien requis" };
  }
  const sections: Section[] = ["TOLERIE", "SOUDURE", "ELECTRICITE", "POIDS_LOURDS", "POIDS_LEGERS"];
  if (!sections.includes(section)) return { error: "Section invalide" };

  const panne = await db.panne.update({
    where: { id: panneId },
    data: { section, mecanicienNom: mecanicienNom.trim(), statut: StatutPanne.EN_COURS },
  });
  revalidatePath(`/ordres/${panne.ordreReparationId}`);
  revalidatePath("/controleur");
  return { data: panne };
}

export async function updatePanneStatut(panneId: string, statut: StatutPanne) {
  const acces = await exigerRole(["ADMIN", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  const statuts: StatutPanne[] = ["SIGNALE", "EN_COURS", "RESOLU"];
  if (!statuts.includes(statut)) return { error: "Statut de panne invalide" };

  const panne = await db.panne.update({
    where: { id: panneId },
    data: { statut },
  });
  revalidatePath(`/ordres/${panne.ordreReparationId}`);
  revalidatePath("/controleur");
  return { data: panne };
}
