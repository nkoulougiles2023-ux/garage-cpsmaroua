# Badge Count

**Ce que c’est** — Une pastille numérique lisible près de la cloche ou de l’entrée Alertes.

**Où** — NotificationBell, dock mobile « Alertes ».

**Recette CPS** — Forme ronde min 20 px, rouge sur blanc, texte tabulaire, `9+` au-delà de 9, `aria-label` « N notifications non lues ». Rebond de 300 ms au changement de valeur (`key={count}`).

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
