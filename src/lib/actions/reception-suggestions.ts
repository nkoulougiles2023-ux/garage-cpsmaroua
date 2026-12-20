"use server";

import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { exigerRole } from "./guard";

export type SuggestionClient = {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string | null;
  adresse: string | null;
  vehicles: { id: string; matricule: string; marque: string; modele: string }[];
};

export type SuggestionVehicule = {
  id: string;
  matricule: string;
  marque: string;
  modele: string;
  typeVehicule: string;
  numeroChassis: string | null;
  client: {
    id: string;
    nom: string;
    prenom: string;
    telephone: string;
    email: string | null;
    adresse: string | null;
  };
};

function normaliser(valeur: string) {
  return valeur
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
}

function tokensDe(requete: string) {
  return requete
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);
}

/** Suggestions de clients existants pour la saisie d’une fiche 01. */
export async function suggererClients(requete: string): Promise<SuggestionClient[]> {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE"]);
  if (!acces.ok) return [];

  const q = String(requete ?? "").trim();
  if (q.length < 2) return [];

  const tokens = tokensDe(q);
  const where: Prisma.ClientWhereInput = {
    AND: tokens.map((t) => ({
      OR: [
        { nom: { contains: t, mode: "insensitive" } },
        { prenom: { contains: t, mode: "insensitive" } },
        { telephone: { contains: t } },
        { email: { contains: t, mode: "insensitive" } },
      ],
    })),
  };

  const clients = await db.client.findMany({
    where,
    take: 8,
    orderBy: [{ nom: "asc" }, { prenom: "asc" }],
    include: {
      vehicles: {
        select: { id: true, matricule: true, marque: true, modele: true },
        orderBy: { matricule: "asc" },
      },
    },
  });

  return clients.map((c) => ({
    id: c.id,
    nom: c.nom,
    prenom: c.prenom,
    telephone: c.telephone,
    email: c.email,
    adresse: c.adresse,
    vehicles: c.vehicles,
  }));
}

/**
 * Recherche de véhicules par immatriculation (ou marque / modèle / client).
 * La comparaison exacte se fait sur la plaque normalisée (espaces et tirets ignorés),
 * ce qui déclenche le remplissage automatique côté formulaire.
 */
export async function suggererVehicules(requete: string): Promise<SuggestionVehicule[]> {
  const acces = await exigerRole(["ADMIN", "RECEPTIONNISTE"]);
  if (!acces.ok) return [];

  const q = String(requete ?? "").trim();
  if (q.length < 2) return [];

  const tokens = tokensDe(q);
  const where: Prisma.VehicleWhereInput = {
    AND: tokens.map((t) => ({
      OR: [
        { matricule: { contains: t, mode: "insensitive" } },
        { marque: { contains: t, mode: "insensitive" } },
        { modele: { contains: t, mode: "insensitive" } },
        { client: { nom: { contains: t, mode: "insensitive" } } },
        { client: { prenom: { contains: t, mode: "insensitive" } } },
      ],
    })),
  };

  const include = {
    client: {
      select: {
        id: true,
        nom: true,
        prenom: true,
        telephone: true,
        email: true,
        adresse: true,
      },
    },
  } as const;

  const candidats = await db.vehicle.findMany({
    where,
    take: 12,
    orderBy: { matricule: "asc" },
    include,
  });

  const compact = normaliser(q);
  let tous = candidats;
  if (compact.length >= 4 && !candidats.some((v) => normaliser(v.matricule) === compact)) {
    const suffixe = compact.slice(-4);
    const extra = await db.vehicle.findMany({
      where: { matricule: { contains: suffixe, mode: "insensitive" } },
      take: 6,
      orderBy: { matricule: "asc" },
      include,
    });
    const ids = new Set(tous.map((v) => v.id));
    tous = [...tous, ...extra.filter((v) => !ids.has(v.id))];
  }

  const rang = (v: { matricule: string }) => {
    const n = normaliser(v.matricule);
    if (n === compact) return 0;
    if (n.startsWith(compact)) return 1;
    if (n.includes(compact)) return 2;
    return 3;
  };

  return tous
    .sort((a, b) => rang(a) - rang(b) || a.matricule.localeCompare(b.matricule))
    .slice(0, 8)
    .map((v) => ({
      id: v.id,
      matricule: v.matricule,
      marque: v.marque,
      modele: v.modele,
      typeVehicule: v.typeVehicule,
      numeroChassis: v.numeroChassis,
      client: v.client,
    }));
}
