"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LignePanier = {
  pieceId: string;
  codeBarre: string;
  designation: string;
  categorie: string | null;
  prixUnitaire: number;
  stockMax: number;
  quantite: number;
};

type PanierState = {
  lignes: LignePanier[];
  derniereAction: number;
  ajouter: (ligne: Omit<LignePanier, "quantite">, quantite?: number) => void;
  retirer: (pieceId: string) => void;
  changerQuantite: (pieceId: string, quantite: number) => void;
  vider: () => void;
};

export const usePanier = create<PanierState>()(
  persist(
    (set) => ({
      lignes: [],
      derniereAction: 0,
      ajouter: (ligne, quantite = 1) =>
        set((etat) => {
          const existante = etat.lignes.find((l) => l.pieceId === ligne.pieceId);
          if (existante) {
            return {
              derniereAction: Date.now(),
              lignes: etat.lignes.map((l) =>
                l.pieceId === ligne.pieceId
                  ? {
                      ...l,
                      quantite: Math.min(l.quantite + quantite, Math.max(1, l.stockMax)),
                      stockMax: ligne.stockMax,
                      prixUnitaire: ligne.prixUnitaire,
                    }
                  : l
              ),
            };
          }
          return {
            derniereAction: Date.now(),
            lignes: [
              ...etat.lignes,
              { ...ligne, quantite: Math.min(quantite, Math.max(1, ligne.stockMax)) },
            ],
          };
        }),
      retirer: (pieceId) =>
        set((etat) => ({
          derniereAction: Date.now(),
          lignes: etat.lignes.filter((l) => l.pieceId !== pieceId),
        })),
      changerQuantite: (pieceId, quantite) =>
        set((etat) => ({
          derniereAction: Date.now(),
          lignes: etat.lignes.map((l) =>
            l.pieceId === pieceId
              ? { ...l, quantite: Math.max(1, Math.min(quantite, Math.max(1, l.stockMax))) }
              : l
          ),
        })),
      vider: () => set({ lignes: [], derniereAction: Date.now() }),
    }),
    { name: "cps-panier-v1", version: 1 }
  )
);

export function totalPanier(lignes: LignePanier[]): number {
  return lignes.reduce((somme, l) => somme + l.prixUnitaire * l.quantite, 0);
}

export function nombreArticles(lignes: LignePanier[]): number {
  return lignes.reduce((somme, l) => somme + l.quantite, 0);
}

/** Évite les écarts d'hydratation entre le serveur et le localStorage. */
export function useMonte(): boolean {
  const [monte, setMonte] = useState(false);
  useEffect(() => setMonte(true), []);
  return monte;
}
