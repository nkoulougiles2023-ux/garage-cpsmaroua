"use server";

import { db } from "@/lib/db";
import { exigerPage } from "./guard";

export type ClientBaseListItem = {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string | null;
  adresse: string | null;
  typeClient: string;
  modeleFacture: string;
  prefixeFacture: string | null;
  modeleNumero: string | null;
  formuleFacturation: string | null;
  tvaPourcent: number | null;
  retenuePourcent: number | null;
  libelleRetenue: string | null;
  informationsBase: any;
  nbFactures: number;
  caTotal: number;
  nbVehicules: number;
  derniereFacture: string | null;
};

export async function getClientsBase(search?: string): Promise<ClientBaseListItem[]> {
  const acces = await exigerPage("/clients");
  if (!acces.ok) return [];

  const q = (search ?? "").trim().toLowerCase();
  const clients = await db.client.findMany({
    where: { importeBase: true },
    include: { vehicles: { select: { id: true } } },
  });
  const sums = await db.archiveFacture.groupBy({
    by: ["clientId"],
    _sum: { montant: true },
    _count: { _all: true },
  });
  const parClient = new Map(sums.map((s) => [s.clientId, s]));
  return clients
    .map((c) => {
      const s = parClient.get(c.id);
      const info = (c.informationsBase ?? {}) as any;
      return {
        id: c.id,
        nom: c.nom,
        prenom: c.prenom,
        telephone: c.telephone,
        email: c.email,
        adresse: c.adresse,
        typeClient: c.typeClient,
        modeleFacture: c.modeleFacture,
        prefixeFacture: c.prefixeFacture,
        modeleNumero: c.modeleNumero,
        formuleFacturation: c.formuleFacturation,
        tvaPourcent: c.tvaPourcent,
        retenuePourcent: c.retenuePourcent,
        libelleRetenue: c.libelleRetenue,
        informationsBase: info,
        nbFactures: s?._count._all ?? 0,
        caTotal: s?._sum.montant ?? 0,
        nbVehicules: c.vehicles.length,
        derniereFacture: info.derniereFacture ?? null,
      };
    })
    .filter((c) => {
      if (!q) return true;
      return [c.nom, c.prenom, c.telephone, c.adresse ?? ""].some((v) => v.toLowerCase().includes(q));
    })
    .sort((a, b) => b.caTotal - a.caTotal);
}

export async function getClientBaseById(id: string) {
  const acces = await exigerPage("/clients");
  if (!acces.ok) return null;

  return db.client.findUnique({
    where: { id },
    include: {
      vehicles: { orderBy: { matricule: "asc" }, include: { _count: { select: { archiveFactures: true, ordresReparation: true } } } },
      archiveFactures: { orderBy: { dateFacture: "desc" }, include: { vehicle: { select: { matricule: true, marque: true, modele: true } } } },
    },
  });
}
