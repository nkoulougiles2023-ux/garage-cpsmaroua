# Morph Blob

**Ce que c’est** — Une forme organique lente en arrière-plan, qui donne de la chaleur sans gêner la lecture.

**Où** — En-tête dashboard et clients ; éventuellement un état vide.

**Recette CPS** — Deux `div` en position absolue, `aria-hidden`, `pointer-events:none`, dégradé sage/jaune très peu opaque, `filter: blur(42px)`, `border-radius` animé sur 14–18 s en boucle. Le contenu reste au-dessus (`relative z-10`). Désactiver l’animation en `prefers-reduced-motion`.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
