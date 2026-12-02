"use client";

import { useEffect } from "react";

/**
 * Reflet spéculaire qui suit le curseur sur les surfaces en verre.
 * Aucun rendu : met à jour deux variables CSS sur la carte survolée.
 */
const SELECTEUR = ".quote-mini, .part-card, .auth-card, .glass-panel";

export function GlassSheen() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let dernier: PointerEvent | null = null;

    const appliquer = () => {
      frame = 0;
      const evenement = dernier;
      if (!evenement) return;
      const cible = (evenement.target as Element | null)?.closest(SELECTEUR) as HTMLElement | null;
      if (!cible) return;
      const rect = cible.getBoundingClientRect();
      cible.style.setProperty("--mx", `${evenement.clientX - rect.left}px`);
      cible.style.setProperty("--my", `${evenement.clientY - rect.top}px`);
      cible.dataset.sheen = "on";
    };

    const surMouvement = (evenement: PointerEvent) => {
      dernier = evenement;
      if (!frame) frame = window.requestAnimationFrame(appliquer);
    };

    document.addEventListener("pointermove", surMouvement, { passive: true });
    return () => {
      document.removeEventListener("pointermove", surMouvement);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
