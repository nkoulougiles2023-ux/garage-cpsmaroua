# Emoji Bounce

**Ce que c’est** — Un emoji humain qui rebondit brièvement pour saluer ou célébrer.

**Où** — Salutation du dashboard, éventuellement un KPI.

**Recette CPS** — `@keyframes emoji-bounce` sur 5 s avec 90 % de repos, puis petit saut. Déclenchement au survol/focus également. `aria-hidden` ; ne jamais utiliser un emoji comme substitut d’icône de navigation.

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
