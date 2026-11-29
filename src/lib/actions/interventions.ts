"use server";

import { db } from "@/lib/db";
import { Section, StatutIntervention } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { TAUX_HORAIRE_MAIN_OEUVRE } from "@/lib/constants";
import { exigerRole } from "./guard";

const SECTIONS: Section[] = ["TOLERIE", "SOUDURE", "ELECTRICITE", "POIDS_LOURDS", "POIDS_LEGERS"];

export async function createIntervention(data: {
  ordreReparationId: string;
  mecanicienNom: string;
  section: Section;
  description: string;
}) {
  const acces = await exigerRole(["ADMIN", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };
  if (!data.ordreReparationId) return { error: "Dossier requis" };
  if (!SECTIONS.includes(data.section)) return { error: "Section invalide" };
  if (!data.mecanicienNom || data.mecanicienNom.trim().length < 2) {
    return { error: "Nom du mécanicien requis" };
  }
  if (!data.description || data.description.trim().length < 3) {
    return { error: "Description de l'intervention requise" };
  }

  const intervention = await db.intervention.create({
    data: {
      ordreReparationId: data.ordreReparationId,
      mecanicienNom: data.mecanicienNom.trim(),
      section: data.section,
      description: data.description.trim(),
      tauxHoraire: TAUX_HORAIRE_MAIN_OEUVRE,
    },
  });
  revalidatePath(`/ordres/${data.ordreReparationId}`);
  return { data: intervention };
}

export async function completeIntervention(interventionId: string, heuresTravail: number) {
  const acces = await exigerRole(["ADMIN", "CONTROLEUR"]);
  if (!acces.ok) return { error: acces.error };

  const heures = Number(heuresTravail);
  if (!Number.isFinite(heures) || heures < 0 || heures > 1000) {
    return { error: "Heures de travail invalides" };
  }

  const intervention = await db.intervention.update({
    where: { id: interventionId },
    data: {
      statut: StatutIntervention.TERMINE,
      heuresTravail: Math.round(heures * 100) / 100,
      dateFin: new Date(),
    },
  });
  revalidatePath(`/ordres/${intervention.ordreReparationId}`);
  return { data: intervention };
}
