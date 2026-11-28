"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { PartArt } from "@/components/public/part-art";
import { fcfa } from "@/lib/boutique/format";
import { categorieAffichage } from "@/lib/boutique/config";
import type { PiecePublique } from "@/lib/boutique/queries";
import { usePanier } from "@/lib/shop/cart";
import { useUI } from "@/lib/shop/ui";

type Props = {
  piece: PiecePublique;
  index?: number;
};

export function ProductCard({ piece, index = 0 }: Props) {
  const ajouter = usePanier((e) => e.ajouter);
  const signalerAddition = useUI((e) => e.signalerAddition);
  const [ajoute, setAjoute] = useState(false);
  const [limite, setLimite] = useState(false);
  const enStock = piece.quantiteEnStock;
  const stockFaible = enStock <= 5;
  const disponible = !piece.demo && enStock > 0;

  useEffect(() => {
    if (!ajoute) return;
    const t = setTimeout(() => setAjoute(false), 1500);
    return () => clearTimeout(t);
  }, [ajoute]);

  useEffect(() => {
    if (!limite) return;
    const t = setTimeout(() => setLimite(false), 2000);
    return () => clearTimeout(t);
  }, [limite]);

  function surAjout() {
    if (!disponible) return;
    const lignes = usePanier.getState().lignes;
    const existante = lignes.find((l) => l.pieceId === piece.id);
    if (existante && existante.quantite >= Math.max(1, enStock)) {
      setLimite(true);
      return;
    }
    ajouter({
      pieceId: piece.id,
      codeBarre: piece.codeBarre,
      designation: piece.designation,
      categorie: piece.categorie,
      prixUnitaire: piece.prixUnitaire,
      stockMax: enStock,
    });
    signalerAddition();
    setAjoute(true);
  }

  return (
    <article className="part-card" style={{ animationDelay: `${index * 40}ms` }}>
      <div className="part-figure">
        <span className="part-cat">{categorieAffichage(piece.categorie)}</span>
        <span className={`part-stock ${stockFaible ? "is-low" : ""}`}>
          {piece.demo
            ? "Exemple"
            : stockFaible
              ? `Plus que ${enStock}`
              : `${enStock} en stock`}
        </span>
        <PartArt categorie={piece.categorie} />
      </div>
      <div className="part-body">
        <p className="part-ref num">{piece.codeBarre}</p>
        <h3 className="part-name">{piece.designation}</h3>
        <div className="part-foot">
          <span className="part-price num">
            {fcfa(piece.prixUnitaire)}
            <small>PRIS À L&apos;ATELIER</small>
          </span>
          <button
            type="button"
            className="add-btn"
            onClick={surAjout}
            disabled={!disponible}
            aria-label={
              disponible
                ? `Ajouter ${piece.designation} au panier`
                : `${piece.designation} indisponible à la commande en ligne`
            }
          >
            {ajoute ? (
              <Check size={16} strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
        {limite && (
          <p className="label-sm" style={{ color: "var(--stamp)", letterSpacing: "0.04em", textTransform: "none" }} role="status">
            Stock maximum atteint ({enStock} disponibles).
          </p>
        )}
      </div>
    </article>
  );
}
