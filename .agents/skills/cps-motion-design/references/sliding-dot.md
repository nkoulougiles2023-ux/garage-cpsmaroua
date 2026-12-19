# Sliding Dot

**Ce que c’est** — Un petit point qui accompagne l’actif et glisse latéralement au changement.

**Où** — Dock mobile (5 colonnes égales) et barre d’onglets dossier.

**Recette CPS** — Calculer la position à partir de l’index actif. Dans le dock : `left: calc(var(--active-index) * 20% + 10%)`. Dans les onglets (7 colonnes égales) : `left: calc((var(--tab-index) + .5) * 100% / 7)`. Transition de 250 ms, courbe `--ease-out`.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
