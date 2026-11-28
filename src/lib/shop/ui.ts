"use client";

import { create } from "zustand";

type EtatUI = {
  panierOuvert: boolean;
  ouvrirPanier: () => void;
  fermerPanier: () => void;
  derniereAddition: number;
  signalerAddition: () => void;
};

export const useUI = create<EtatUI>((set) => ({
  panierOuvert: false,
  ouvrirPanier: () => set({ panierOuvert: true }),
  fermerPanier: () => set({ panierOuvert: false }),
  derniereAddition: 0,
  signalerAddition: () => set({ derniereAddition: Date.now() }),
}));
