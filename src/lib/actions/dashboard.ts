"use server";
import { db } from "@/lib/db";
import { StatutOR } from "@prisma/client";
import { exigerRole } from "./guard";

export async function getDashboardStats() {
  const acces = await exigerRole(["ADMIN"]);
  if (!acces.ok) throw new Error(acces.error);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const debutSerie = new Date(now.getFullYear(), now.getMonth() - 6, 1);

  const [vehiculesAuGarage, ordresEnCours, piecesEnStock, revenusMois, revenusTotal, ordresRecents, paiementsSerie] =
    await Promise.all([
      db.ordreReparation.count({
        where: { statut: { not: StatutOR.CLOTURE } },
      }),
      db.ordreReparation.count({
        where: { statut: StatutOR.EN_COURS },
      }),
      db.piece.count({
        where: { quantiteEnStock: { gt: 0 } },
      }),
      db.paiement.aggregate({
        where: { date: { gte: startOfMonth } },
        _sum: { montant: true },
      }),
      db.paiement.aggregate({ _sum: { montant: true } }),
      db.ordreReparation.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { vehicle: { include: { client: true } } },
      }),
      db.paiement.findMany({
        where: { date: { gte: debutSerie } },
        select: { date: true, montant: true },
      }),
    ]);

  const revenusParMois = Array.from({ length: 7 }, (_, index) => {
    const mois = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1);
    const suivant = new Date(mois.getFullYear(), mois.getMonth() + 1, 1);
    const label = mois.toLocaleDateString("fr-FR", { month: "short" });
    const value = paiementsSerie
      .filter((paiement) => paiement.date >= mois && paiement.date < suivant)
      .reduce((somme, paiement) => somme + paiement.montant, 0);
    return { label, value };
  });

  return {
    vehiculesAuGarage,
    ordresEnCours,
    piecesEnStock,
    revenusMois: revenusMois._sum.montant ?? 0,
    revenusTotal: revenusTotal._sum.montant ?? 0,
    revenusParMois,
    ordresRecents,
  };
}
