# Floating Pill

**Ce que c’est** — Un rail ou indicateur qui se détache du fond, l’actif est une pastille qui semble flotter.

**Où** — Chrome interne, onglets dossier, dock.

**Recette CPS** — Le rail des onglets du dossier et l’état actif du dock. Utiliser une pastille pleine arrondie, une ombre portée basse et un contraste suffisant. Ne pas transformer les cartes de contenu en pilules.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
