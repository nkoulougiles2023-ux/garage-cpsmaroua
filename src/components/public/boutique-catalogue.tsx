"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/public/product-card";
import type { PiecePublique } from "@/lib/boutique/queries";
import { categorieAffichage, trierCategories } from "@/lib/boutique/config";

export function BoutiqueCatalogue({
  pieces,
  source,
}: {
  pieces: PiecePublique[];
  source: "db" | "demo";
}) {
  const [categorie, setCategorie] = useState("Toutes");
  const [recherche, setRecherche] = useState("");

  const categories = useMemo(
    () => ["Toutes", ...trierCategories(pieces.map((p) => categorieAffichage(p.categorie)))],
    [pieces]
  );

  const filtrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return pieces.filter((piece) => {
      const bonneCategorie =
        categorie === "Toutes" || categorieAffichage(piece.categorie) === categorie;
      const correspond =
        terme.length === 0 ||
        piece.designation.toLowerCase().includes(terme) ||
        piece.codeBarre.toLowerCase().includes(terme) ||
        (piece.categorie ?? "").toLowerCase().includes(terme);
      return bonneCategorie && correspond;
    });
  }, [pieces, categorie, recherche]);

  return (
    <>
      <div className="shop-toolbar">
        <div className="filter-chips" role="group" aria-label="Filtrer par catégorie">
          {categories.map((nom) => (
            <button
              key={nom}
              type="button"
              className={`chip ${categorie === nom ? "is-active" : ""}`}
              onClick={() => setCategorie(nom)}
              aria-pressed={categorie === nom}
            >
              {nom}
            </button>
          ))}
        </div>
        <label className="shop-search">
          <Search size={15} strokeWidth={1.8} aria-hidden="true" />
          <span className="sr-only">Rechercher une pièce</span>
          <input
            type="search"
            placeholder="Référence, pièce, catégorie…"
            value={recherche}
            onChange={(evenement) => setRecherche(evenement.target.value)}
          />
        </label>
      </div>

      <div className="shop-meta">
        <span>
          {filtrees.length} référence{filtrees.length > 1 ? "s" : ""}
          {categorie !== "Toutes" ? ` · ${categorie}` : ""}
        </span>
        <span>
          {source === "db"
            ? "Stock du magasin, mis à jour en direct"
            : "Catalogue de démonstration — magasin indisponible"}
        </span>
      </div>

      {filtrees.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontWeight: 600, color: "var(--ink)" }}>Aucune pièce ne correspond.</p>
          <p>Essayez une autre catégorie, ou appelez le magasin au 694 44 49 35.</p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setCategorie("Toutes");
              setRecherche("");
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="shop-grid-catalog">
          {filtrees.map((piece, index) => (
            <ProductCard key={piece.id} piece={piece} index={index} />
          ))}
        </div>
      )}
    </>
  );
}
