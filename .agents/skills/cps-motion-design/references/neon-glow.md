# Neon Glow

**Ce que c’est** — Un halo coloré très localisé qui signale l’élément actif ou l’action principale.

**Où** — Onglet actif, bouton central, CTA principal au survol.

**Recette CPS** — `box-shadow: 0 0 0 1px color-mix(in oklab, var(--primary) 55%, transparent), 0 10px 30px -10px color-mix(in oklab, var(--primary) 70%, transparent)`. Halo uniquement sur fond sombre ou bouton plein ; pas de texte néon.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
