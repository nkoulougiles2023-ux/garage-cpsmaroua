# Thème installé — 21st.dev « Sage Garden »

## Source

- Thème : **Sage Garden** par **Serafim** (`@serafimcloud`)
- Page : https://21st.dev/@serafimcloud/themes/sage-garden
- Type : thème shadcn/ui, modes clair et sombre, radius `0.35rem`
- Récupéré le 04/12/2026 via les tokens publics de la page 21st.dev

> 21st.dev réserve le téléchargement d'un composant/template à un compte gratuit ou à une clé API. Le thème, lui, expose ses tokens publiquement : ils ont été installés directement dans `src/app/globals.css`, avec les adaptations CPS ci-dessous.

## Tokens d'origine (clair)

| Token | Valeur |
|---|---|
| `--background` | `#f8f7f4` |
| `--foreground` | `#1a1f2e` |
| `--primary` | `#7c9082` |
| `--primary-foreground` | `#ffffff` |
| `--secondary` | `#ced4bf` |
| `--accent` | `#bfc9bb` |
| `--muted` | `#e8e6e1` |
| `--muted-foreground` | `#6b7280` |
| `--card` | `#ffffff` |
| `--border` | `#e8e6e1` |
| `--ring` | `#7c9082` |
| `--destructive` | `#c73e3a` |
| `--radius` | `0.35rem` |

## Tokens d'origine (sombre)

| Token | Valeur |
|---|---|
| `--background` | `#0a0a0a` |
| `--foreground` | `#f5f5f5` |
| `--primary` | `#7c9082` |
| `--primary-foreground` | `#000000` |
| `--secondary` | `#1a1a1a` |
| `--accent` | `#36443a` |
| `--muted` | `#1a1a1a` |
| `--muted-foreground` | `#a0a0a0` |
| `--card` | `#121212` |
| `--border` | `#2a2a2a` |
| `--ring` | `#7c9082` |
| `--destructive` | `#ef4444` |

## Pourquoi ce thème pour CPS

- **Sage / vert naturel** : prolonge l'identité verte de Garages CPS sans tomber dans le vert générique actuel.
- **Fond chaud `#f8f7f4`** : rappelle le papier de l'atelier et les documents CPS.
- **Faible bruit visuel** : adapté aux formulaires denses, tableaux de pièces, factures et au processus en 8 étapes.
- **Clair et sombre** : confort à l'accueil (jour) et en atelier (nuit).
- **Radius `0.35rem`** : plus sérieux/technique que les arrondis génériques, tout en laissant les surfaces Liquid Glass arrondies.
- Écarté : Modern Minimal/Vercel (bleu/noir trop génériques), Lime Frost (trop acide pour un garage), Vintage Paper (trop sépia pour un outil de gestion quotidien).

## Adaptations CPS

1. **Primaire assombri** `#7c9082` → `#5f7466` en clair : le texte blanc de nos boutons passe le contraste AA (le token d'origine était trop clair pour du texte blanc).
2. **Primaire éclairci** `#9bb3a0` en sombre pour rester lisible sur fond noir.
3. **Jaune atelier** `--signal` conservé : il reste l'accent de la marque (indicateur actif, dock, badges).
4. **Sidebar** dérivée du thème : vert forêt profond, accent sauge clair.
5. **Radius** appliqué aux composants ; les cartes et boutons gardent leur traitement Liquid Glass (rayons plus généreux/pilules) pour ne pas casser l'identité déjà validée.
6. **Contraste** : `--muted-foreground` assombri en clair et éclairci en sombre pour les textes secondaires.

## Application

- Tokens installés dans `src/app/globals.css` (`:root` et `.dark`).
- Aucun impact sur le site public, qui possède son propre monde visuel (`public.css` / `auth.css`).
- Vérification à faire : capture du tableau de bord et de l'espace dossier en clair et sombre ; détecteur Impeccable ; build Next.js.

## Composants installés

En complément du thème, le composant **Admin Dashboard Cards** de **WRAPCODERS** a été installé depuis 21st.dev :

- Page : https://21st.dev/@wrapcoders/components/admin-dashboard-cards
- Commande : `npx shadcn@latest add "https://21st.dev/r/wrapcoders/admin-dashboard-cards?api_key=…" --yes`
- Fichier : `src/components/admin-dashboard-cards.tsx` (autonome, lucide-react uniquement)
- Intégration CPS :
  - les 4 KPI utilisent `StatCard` via le wrapper client `src/components/dashboard/dashboard-stat-card.tsx` ;
  - le graphique `RevenueOverviewCard` affiche les encaissements réels des 7 derniers mois (`getDashboardStats`) ;
  - libellés traduits en français, devise FCFA.
- Crédit auteur : WRAPCODERS (21st.dev).
- Clé API 21st stockée localement dans `.tokens.tmp.json` (ignoré par Git), jamais versionnée.

## Vérifications finales

- Thème clair et sombre appliqués, contrastes vérifiés.
- Graphique et cartes KPI rendus sans erreur console côté client.
- Build Next.js et déploiement production validés.
---

## Finitions 19/12/2026 â€” CPS Motion Kit (10 signatures)

Le thÃ¨me Sage Garden / Liquid Glass est prolongÃ© par le skill local **`cps-motion-design`** (`.agents/skills/cps-motion-design`, copie globale `~/.dsh/skills/`) : Floating Pill, Sliding Dot, Glass Bar, Center Button, Label Reveal, Curved Notch, Neon Glow, Emoji Bounce, Badge Count et Morph Blob. Les recettes sont dans `src/app/motion-kit.css` et le dÃ©tail dans [`DESIGN-MOTION.md`](DESIGN-MOTION.md). Le dock mobile (`src/components/layout/mobile-dock.tsx`) concentre glass bar, encoche courbe, bouton central, pastille active et point glissant ; le site public Â« papeterie Â» reste hors pÃ©rimÃ¨tre.

---

## Charte des documents PDF (19/12/2026)

Tous les PDF gÃ©nÃ©rÃ©s (dossier processus, OR, picklist, clÃ´ture, facture historique, attestation, bordereau de sortie) partagent dÃ©sormais la mÃªme charte : A4 portrait, banniÃ¨re `CPS1.png`, pied `CPS2.png`, en-tÃªte centrÃ© `EnteteDocument`, marges 30 pt, sections aÃ©rÃ©es et signatures en pied de page. Les 13 modÃ¨les du dossier de rÃ©fÃ©rence tiennent sur **une seule page** ; les modes compacts prennent le relais au-delÃ  de 6 Ã  10 lignes selon le document. DÃ©tail, seuils et vÃ©rifications : [`DESIGN-PDF.md`](DESIGN-PDF.md) ; planche dâ€™ensemble : [`docs/pdf/apercus/planche-uniformite.png`](pdf/apercus/planche-uniformite.png).
