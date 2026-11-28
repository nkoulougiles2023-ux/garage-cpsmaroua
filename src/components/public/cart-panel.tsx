"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import {
  nombreArticles,
  totalPanier,
  usePanier,
} from "@/lib/shop/cart";
import { useUI } from "@/lib/shop/ui";
import { fcfa } from "@/lib/boutique/format";
import { PartArtMini } from "@/components/public/part-art";

export function CartPanel() {
  const ouverte = useUI((e) => e.panierOuvert);
  const fermer = useUI((e) => e.fermerPanier);
  const lignes = usePanier((e) => e.lignes);
  const changerQuantite = usePanier((e) => e.changerQuantite);
  const retirer = usePanier((e) => e.retirer);
  const vider = usePanier((e) => e.vider);

  const [portail, setPortail] = useState<HTMLElement | null>(null);
  const fermerRef = useRef<HTMLButtonElement>(null);
  const panneauRef = useRef<HTMLElement>(null);

  useEffect(() => setPortail(document.body), []);

  useEffect(() => {
    if (!ouverte) return;
    fermerRef.current?.focus();

    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fermer();
        return;
      }
      if (e.key !== "Tab") return;
      // Piège de focus : la tabulation reste dans le panneau.
      const panneau = panneauRef.current;
      if (!panneau) return;
      const focusables = panneau.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault();
        premier.focus();
      }
    };

    document.addEventListener("keydown", surTouche);
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = overflowAvant;
    };
  }, [ouverte, fermer]);

  const total = useMemo(() => totalPanier(lignes), [lignes]);
  const articles = useMemo(() => nombreArticles(lignes), [lignes]);

  if (!portail || !ouverte) return null;

  return createPortal(
    <div className="public-root">
      <button
        type="button"
        aria-label="Fermer le panier"
        className="cart-backdrop"
        onClick={fermer}
      />
      <aside
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        ref={panneauRef}
      >
        <header className="cart-head">
          <div>
            <h2 className="cart-title">Panier</h2>
            <p className="label-sm muted" style={{ marginTop: "0.25rem" }}>
              {articles} article{articles > 1 ? "s" : ""} · retrait ou livraison à Maroua
            </p>
          </div>
          <button
            type="button"
            className="cart-close"
            onClick={fermer}
            ref={fermerRef}
            aria-label="Fermer le panier"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <div className="cart-lines">
          {lignes.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={28} strokeWidth={1.5} aria-hidden="true" />
              <p>Votre panier est vide.</p>
              <p className="label-sm" style={{ letterSpacing: "0.06em" }}>
                Les pièces disponibles à la vente sont au magasin de l&apos;atelier.
              </p>
              <Link href="/boutique" className="btn btn-outline btn-sm" onClick={fermer}>
                Voir la boutique
              </Link>
            </div>
          ) : (
            lignes.map((ligne) => (
              <div className="cart-line" key={ligne.pieceId}>
                <div className="cart-line-fig" aria-hidden="true">
                  <PartArtMini categorie={ligne.categorie} />
                </div>
                <div>
                  <p className="cart-line-name">{ligne.designation}</p>
                  <p className="cart-line-meta num">{ligne.codeBarre}</p>
                  <div className="qty" style={{ marginTop: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => changerQuantite(ligne.pieceId, ligne.quantite - 1)}
                      disabled={ligne.quantite <= 1}
                      aria-label={`Retirer un ${ligne.designation}`}
                    >
                      <Minus size={12} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <span aria-live="polite">{ligne.quantite}</span>
                    <button
                      type="button"
                      onClick={() => changerQuantite(ligne.pieceId, ligne.quantite + 1)}
                      disabled={ligne.quantite >= ligne.stockMax}
                      aria-label={`Ajouter un ${ligne.designation}`}
                    >
                      <Plus size={12} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="cart-line-right">
                  <span className="cart-line-price num">{fcfa(ligne.prixUnitaire * ligne.quantite)}</span>
                  <button
                    type="button"
                    onClick={() => retirer(ligne.pieceId)}
                    className="label-sm muted"
                    style={{ background: "none", border: "none", cursor: "pointer", display: "inline-flex", gap: "0.25rem", alignItems: "center", padding: "0.15rem" }}
                  >
                    <Trash2 size={12} strokeWidth={1.75} aria-hidden="true" />
                    Retirer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {lignes.length > 0 && (
          <footer className="cart-foot">
            <div className="cart-total-row">
              <span className="label">Sous-total</span>
              <span className="total-value num">{fcfa(total)}</span>
            </div>
            <p className="label-sm muted" style={{ letterSpacing: "0.04em", textTransform: "none" }}>
              Paiement Orange Money à l&apos;étape suivante · livraison calculée selon le mode de retrait.
            </p>
            <Link href="/boutique/panier" className="btn btn-primary" onClick={fermer}>
              Passer commande
            </Link>
            <button
              type="button"
              onClick={vider}
              className="label-sm muted"
              style={{ background: "none", border: "none", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "0.25em" }}
            >
              Vider le panier
            </button>
          </footer>
        )}
      </aside>
    </div>,
    portail
  );
}
