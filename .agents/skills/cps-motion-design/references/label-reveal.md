# Label Reveal

**Ce que c’est** — Un libellé qui se dévoile au survol ou au focus d’une icône seule.

**Où** — Icônes du header (thème, notifications, déconnexion), libellé du bouton central.

**Recette CPS** — Pseudo-élément `::after` avec `content: attr(data-tip)`, `clip-path: inset(0 100% 0 0)` → `inset(0)`, `translateY(2px)` → `0`, 150 ms. Toujours un `aria-label` sur le bouton. Le libellé ne doit pas masquer les contrôles voisins.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
