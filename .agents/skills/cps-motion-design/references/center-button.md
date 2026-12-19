# Center Button

**Ce que c’est** — L’action principale surélevée au centre de la barre de navigation mobile.

**Où** — Dock mobile.

**Recette CPS** — Bouton cercle de 58 px, `transform: translateY(-22px)`, bordure 3 px de la couleur du fond, fond `var(--primary)`, halo sage. Libellé accessible (`aria-label`) et texte révélé au survol/focus. L’action dépend du rôle : nouvelle fiche (admin/réception), nouveau picklist (contrôleur), picklists (magasinier).

## Implémentation

La recette CSS de référence est dans `src/app/motion-kit.css` et déjà branchée dans l’application (dock mobile `src/components/layout/mobile-dock.tsx`, header, onglets dossier, dashboard, clients). Pour la réutiliser : ajouter la classe correspondante sur l’élément et les variables `--active-index` / `--tab-index` quand le motif dépend d’un index.

## Garde-fous

- `@media (prefers-reduced-motion: reduce)` : supprimer translations/rotations, garder un changement d’état instantané.
- `prefers-reduced-transparency: reduce` : remplacer le verre par `var(--card)`.
- Focus clavier visible, contraste du texte ≥ 4,5:1, cible tactile ≥ 44 px.
- Ne pas cacher une information importante dans le libellé révélé : le `aria-label` est la source.
