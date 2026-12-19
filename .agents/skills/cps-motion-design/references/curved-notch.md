# Curved Notch

**Ce que c’est** — Une encoche demi-cercle découpée dans le haut de la barre pour accueillir le bouton central.

**Où** — Dock mobile.

**Recette CPS** — Masque CSS sur la barre : `mask: radial-gradient(circle 31px at 50% 0, transparent 30px, #000 31px)`. Le bouton central est un frère, au-dessus ; la barre porte `filter: drop-shadow()` pour conserver une ombre. Tester Chrome/Safari/Firefox.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
