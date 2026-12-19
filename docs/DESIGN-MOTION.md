# CPS Motion Design — 10 signatures de micro-interaction

**Date :** 19 décembre 2026  
**Périmètre :** application interne uniquement (dashboard, clients, dossiers, chrome mobile).  
Le site public « papeterie d’atelier » garde volontairement sa direction : papier os, encre, rayons ≤ 4 px, aucun verre décoratif ni néon.

---

## 1. Skill installé

Un skill local a été créé, documenté et installé :

| Emplacement | Rôle |
|---|---|
| `.agents/skills/cps-motion-design/` | Source versionnée dans le dépôt |
| `~/.dsh/skills/cps-motion-design/` | Copie installée globalement pour les agents |
| `~/.dsh/skills/cps-motion-design/SKILL.md` | Déclencheurs, principes, mapping, tokens |
| `references/*.md` | Une fiche par signature (`floating-pill.md`, `sliding-dot.md`, etc.) |

Le skill est enregistré dans le catalogue DSH (`cps-motion-design`) et complète `impeccable`, `design-taste-frontend` et `make-interfaces-feel-better` déjà présents.

> **Nommage :** les noms fournis par le gérant (`FLOTING PILL`, `BAGDE COUNT`, `MORH BLOB`) ont été normalisés en **Floating Pill**, **Badge Count**, **Morph Blob**.

---

## 2. Les 10 signatures et leur emplacement dans le produit

| # | Signature | Où elle est appliquée | Fichier / classe |
|---|---|---|---|
| 1 | **Floating Pill** | Pastille active du dock, rail d’onglets du dossier, badge d’étape courante | `.mobile-dock__pill`, `.dossier-tabrail`, `.floating-pill` |
| 2 | **Sliding Dot** | Point jaune sous l’onglet actif (mesuré à la largeur réelle du libellé) et sous l’entrée active du dock | `.tab-sliding-dot`, `.mobile-dock__dot` |
| 3 | **Glass Bar** | Barre mobile flottante + header interne déjà en verre ; fallback transparence réduite | `.mobile-dock__bar::before`, `.app-topbar` |
| 4 | **Center Button** | Bouton d’action surélevé au centre du dock : nouvelle fiche (ADMIN/RÉCEPTION), nouveau picklist (CONTRÔLEUR), livraisons (MAGASINIER) | `.dock-center`, `.dock-center__button` |
| 5 | **Label Reveal** | Libellés au survol/focus des icônes du header (thème, notifications, déconnexion, menu) et du bouton central | `.has-label-reveal[data-tip]`, `.dock-center__label` |
| 6 | **Curved Notch** | Encoche demi-cercle en haut de la barre de verre autour du bouton central | `mask: radial-gradient(circle 31px at 50% 0, …)` sur `.mobile-dock__bar::before` |
| 7 | **Neon Glow** | Halo vert sage sur l’onglet actif, le bouton central, le CTA « Nouvelle fiche » et le bouton Rechercher | `.neon-glow`, `.neon-cta`, `.dossier-tab--active`, `.step-active-glow` |
| 8 | **Emoji Bounce** | Salutation du dashboard (`Bonjour, … 👋`) et éclat du KPI « CA archivé » (`✨`) | `.emoji-bounce` |
| 9 | **Badge Count** | Cloche de notifications et entrée « Alertes » du dock ; rebond à chaque changement de compteur | `.badge-count`, `.dock-badge` |
| 10 | **Morph Blob** | Deux formes organiques lentes en fond des en-têtes Dashboard et Clients | `.morph-blob--sage`, `.morph-blob--sun` |

---

## 3. Nouveau dock de navigation mobile

- Visible sous `768 px`, pour les rôles **ADMIN, RECEPTIONNISTE, CONTROLEUR, MAGASINIER** (le portail client et le site public ne sont pas touchés).
- 5 colonnes : Accueil · Dossiers · **bouton central** · Clients/Stock · Alertes.
- **Glass bar** : `backdrop-filter`, reflet supérieur, ombre portée par `drop-shadow` sur le parent (l’encoche masque la barre, pas le bouton).
- **Curved notch** : demi-cercle de 31 px taillé dans le haut de la barre ; le bouton central de 58 px s’y loge (`translateY(-25px)`).
- **Sliding dot** : position calculée sur 5 colonnes égales ; il suit l’entrée active avec une transition de 250 ms. Au centre, le bouton porte l’état actif.
- **Badge Count** : le badge de la cloche est repris sur « Alertes ». Taper « Alertes » ouvre le panneau de notifications existant via l’événement `cps:open-notifications` (pas de duplication de logique).
- Le contenu principal gagne `pb-28` sous `md` et le bouton de chat passe au-dessus du dock (`bottom-24 right-4 md:bottom-6 md:right-6`).
- Le centre du dock change selon le rôle et la permission : jamais de nouvelle fiche pour un magasinier.

---

## 4. Changements visibles sur desktop

- **Onglets du dossier** : rail en verre arrondi, onglet actif en pastille flottante avec halo sage, point jaune glissant sous l’onglet actif (mesure réelle par `ResizeObserver`, pas un pourcentage approximatif), `aria-current="step"`.
- **Stepper** : l’étape courante respire doucement (halo) ; les étapes terminées gardent leur coche.
- **Badge d’étape** en tête de dossier : pastille de verre flottante.
- **Dashboard** : fond organique lent derrière la salutation, emoji 👋, CTA « Nouvelle fiche » vers `/dossiers/nouveau` (le vrai flux), halo au survol.
- **Clients** : fond organique, éclat ✨ sur le KPI, bouton Rechercher avec halo.
- **Header** : les icônes seules révèlent leur libellé au survol ou au focus clavier (pas de tooltip natif lourd).
- **Notifications** : le badge numérique rebondit quand le compteur change ; libellé accessible mis à jour.

---

## 5. Mouvement, accessibilité, performance

### Tokens (`src/app/motion-kit.css`)

```css
--motion-quick: 150ms;   /* sortie, fermeture, hover */
--motion-fast: 250ms;    /* onglet, dock, ouverture */
--motion-slow: 400ms;    /* indicateur, révélation */
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1);
```

### Règles tenues

- **`prefers-reduced-motion: reduce`** : plus de blob animé, plus de rebond emoji/badge, plus de translation ni de rebond du bouton central ; tous les changements d’état restent immédiats et lisibles.
- **`prefers-reduced-transparency: reduce`** : le dock, le rail et les pastilles repassent sur `var(--card)` opaque.
- **Focus clavier** : outline conservé ; `aria-current`, `aria-label`, `aria-expanded` sur la cloche, libellé du bouton central.
- **Lisibilité** : le point et la pastille ne portent jamais seuls l’information ; le texte de l’onglet reste lisible. Le badge est lisible sans animation.
- **Performance** : pas d’animation de `width`/`height` en boucle ; transformations, opacité, `clip-path`, `border-radius`, `box-shadow` ponctuels. Le flou reste limité à la chrome (dock, app-topbar, rail) et aux deux blobs d’en-tête. `will-change` uniquement sur les blobs.
- **Pas de verre sur le contenu**, pas de néon sur le texte, pas d’emoji utilisé comme icône de navigation.
- **Dark mode** : recettes dédiées (verre sombre, item actif plus clair, halo adapté).

---

## 6. Fichiers

| Fichier | Rôle |
|---|---|
| `src/app/motion-kit.css` | Tokens, les 10 recettes, dark, transparence réduite, reduced-motion |
| `src/app/globals.css` | Importe `motion-kit.css` |
| `src/components/layout/mobile-dock.tsx` | Dock mobile (glass bar, notch, center, pill, dot, badge, labels) |
| `src/components/layout/app-shell.tsx` | Monte le dock, ajoute la marge basse mobile |
| `src/components/layout/header.tsx` | Label Reveal sur les icônes, CTA néon, Menu |
| `src/components/layout/notification-bell.tsx` | Badge Count animé, événement d’ouverture depuis le dock, labels |
| `src/components/layout/chat-panel.tsx` | Bouton chat remonté au-dessus du dock sur mobile |
| `src/components/processus/dossier-workspace.tsx` | Rail en verre, onglet actif néon, sliding dot mesuré, stepper, pastille |
| `src/app/(app)/dashboard/page.tsx` | Blobs, emoji, CTA « Nouvelle fiche » (nouveau flux) |
| `src/app/(app)/clients/page.tsx` | Blobs, éclat KPI, CTA néon |
| `.agents/skills/cps-motion-design/` | Skill local versionné (SKILL.md + 10 références) |

---

## 7. Vérifications

- `npx tsc --noEmit` : OK.
- `npm run build` : OK.
- Desktop 1440 : dot centré à ±0 px sur l’onglet actif après clic (mesuré : 401/401 puis 598/598), dock masqué, label reveal `opacity: 1` au survol.
- Mobile 390 : dock visible, encoche et bouton central dans le viewport, badge 1 sur Alertes, ouverture du panneau de notifications via le dock, clic central → `/dossiers/nouveau`, aucun débordement horizontal (`scrollWidth = 390`).
- Dock actif : pastille et point centrés sur « Clients » (265/265 px).
- Mode sombre : capture vérifiée.
- `prefers-reduced-motion` : captures et vérification du rendu sans animation.
- Aucune erreur console.

Aperçus : `docs/design/apercus/` (dashboard desktop/mobile, dossier desktop/mobile, clients mobile, dark, label reveal).
