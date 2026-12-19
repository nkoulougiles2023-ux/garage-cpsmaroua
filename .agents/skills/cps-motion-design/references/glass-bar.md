# Glass Bar

**Ce que c’est** — Une barre de chrome translucide, lisible sur le contenu qui défile derrière elle.

**Où** — Dock mobile, header, rails de navigation.

**Recette CPS** — `background: color-mix(in oklab, var(--card) 72%, transparent)`, `backdrop-filter: blur(24px) saturate(1.5)`, bordure blanche à 50 %, reflet supérieur, ombre profonde. Fallback `prefers-reduced-transparency` → fond opaque. Jamais sur une carte de contenu.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
