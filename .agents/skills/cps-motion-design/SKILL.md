---
name: cps-motion-design
description: >-
  Use when polishing the CPS Maroua internal application and implementing its ten signature
  micro-interactions — Floating Pill, Sliding Dot, Glass Bar, Center Button, Label Reveal,
  Curved Notch, Neon Glow, Emoji Bounce, Badge Count and Morph Blob. Covers where each motif
  belongs in the Sage Garden / Liquid Glass world, the CSS recipe, accessibility and
  reduced-motion rules. Trigger on "polish the app", "upgrade the design", "add motion",
  "floating pill", "glass bar", "sliding dot", "center button", "label reveal", "curved notch",
  "neon glow", "emoji bounce", "badge count", "morph blob".
---

# CPS Motion Design — les 10 signatures

Skill local de design pour l’application interne **Garages CPS Maroua** (mode Operate).
Il complète `impeccable`, `design-taste-frontend` et `make-interfaces-feel-better` : il ne
remplace ni la direction « Sage Garden / Liquid Glass », ni le brief public « papeterie
d’atelier » (à ne pas contaminer par du verre décoratif).

## Principe

Une seule signature par intention. Le mouvement sert l’orientation, la confirmation ou le
repère ; jamais un effet posé « pour faire riche ». Sur l’application interne :

- **Glass** uniquement sur la chrome (header, dock, rails) — jamais sur le contenu.
- **Neon** sur 1 ou 2 points focaux maximum (bouton central, onglet actif) ; vert sage, pas
  de néon cyan/magenta parasite.
- **Emoji** seulement dans une salutation ou un état vide humain, jamais comme icône de
  navigation.
- **Morph Blob** en fond de bandeau (dashboard, clients), derrière le contenu, `aria-hidden`.
- Toujours `prefers-reduced-motion: reduce` : opacité/couleur immédiates, pas de translation.
- Une entrée déjà visible par défaut : on anime la transformation, pas une opacity 0 bloquante.

## Les 10 signatures

| Skill | Quand l’utiliser | Référence |
|---|---|---|
| **Floating Pill** | Rail d’onglets du dossier, indicateur actif du dock, badge d’étape courante. | [floating-pill.md](references/floating-pill.md) |
| **Sliding Dot** | Dock mobile (5 colonnes égales) et onglets dossier ; point qui glisse vers l’actif. | [sliding-dot.md](references/sliding-dot.md) |
| **Glass Bar** | Barre mobile et chrome interne : fond translucide, filet spéculaire, ombre profonde. | [glass-bar.md](references/glass-bar.md) |
| **Center Button** | Bouton d’action central surélevé du dock (nouvelle fiche, picklist, livraison). | [center-button.md](references/center-button.md) |
| **Label Reveal** | Icônes seules du header (thème, notifications, déconnexion) et libellé du bouton central. | [label-reveal.md](references/label-reveal.md) |
| **Curved Notch** | Encoche demi-cercle dans la barre de verre autour du bouton central. | [curved-notch.md](references/curved-notch.md) |
| **Neon Glow** | Halo sage maîtrisé sur l’onglet actif, le bouton central et le CTA principal au survol. | [neon-glow.md](references/neon-glow.md) |
| **Emoji Bounce** | Salutation du tableau de bord et petit éclat de KPI ; rebond périodique, jamais frénétique. | [emoji-bounce.md](references/emoji-bounce.md) |
| **Badge Count** | Cloche de notifications et entrée « Alertes » du dock ; chiffre lisible, rebond au changement. | [badge-count.md](references/badge-count.md) |
| **Morph Blob** | Fond organique des en-têtes dashboard et clients ; lent, flouté, faible opacité. | [morph-blob.md](references/morph-blob.md) |

## Tokens de mouvement

```css
--motion-quick: 150ms;   /* sortie, fermeture, hover */
--motion-fast: 250ms;    /* onglet, dock, ouverture */
--motion-slow: 400ms;    /* indicateur, révélation */
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1);
```

Durées et courbes sont définies dans `src/app/motion-kit.css`. Ne pas ajouter de durée
codée en dur hors de ce fichier.

## Règles d’usage

1. Lire le contexte pièce (`impeccable context`) et le brief de la surface avant d’éditer.
2. Préserver Sage Garden : `--primary` vert sage, accent jaune `--signal`, cartes claires,
   thème sombre respecté.
3. Appliquer les motifs sur la chrome et les moments clés ; pas d’effet sur chaque carte.
4. Vérifier mobile 390px et desktop 1440px, hover ET focus clavier, mode sombre,
   `prefers-reduced-motion`.
5. Ne jamais animer `width`/`height` en boucle ; privilégier `transform`, `opacity`,
   `clip-path`, `box-shadow` ponctuel. Blur et `backdrop-filter` seulement sur la chrome.
6. Un badge doit rester lisible sans animation ; un lien doit rester un vrai `<a>` ; un
   bouton central doit rester un `<a>`/`<button>` avec `aria-label`.
7. Ne pas utiliser les motifs sur le site public « papeterie » (rayons ≤ 4 px, encre,
   papier os) : sa direction est volontairement à l’opposé du verre et des néons.
