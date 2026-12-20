# CPS Maroua — Tableau de bord « salle de contrôle »

**Date :** 19–20 décembre 2026  
**Page :** `/dashboard` (rôle ADMIN)  
**Direction :** poste de pilotage d’atelier, sombre et lumineux — le flux des véhicules et le signal de caisse d’abord, les raccourcis ensuite.

Aperçus : `docs/dashboard/apercus/`  
- `dashboard-v2-desktop-fold.png` — premier écran desktop  
- `dashboard-v2-desktop-mid.png` — caisse, priorités, flux  
- `dashboard-v2-desktop-bottom.png` — flux, stock, raccourcis  
- `dashboard-v2-dark-fold.png` / `dashboard-v2-dark-mid.png` — mode sombre  
- `dashboard-v2-mobile*.png` — mobile 390 px, section par section
- `prod-dashboard-fold.png`, `prod-dashboard-mid.png`, `prod-dashboard-bottom.png`, `prod-dashboard-mobile.png` — captures de la version en production (20/12/2026)

---

## 1. L’intention

L’ancien dashboard était une grille de cartes KPI + un graphique + une liste : correct, mais générique. Le nouveau répond à trois questions en moins de dix secondes :

1. **Où en est l’atelier, maintenant ?** → cockpit sombre, compteur de dossiers actifs, rail des 9 étapes, dossiers en mouvement.
2. **Où est l’argent ?** → Signal caisse sur 7 mois, encaissé du mois, variation vs mois précédent, reste à encaisser, derniers paiements.
3. **Que doit-on faire maintenant ?** → « À traiter maintenant » : dossiers en attente, dossiers en bon de commande, facture à encaisser, picklists, stock.

Aucun objectif, score ou tendance n’est inventé. Tous les chiffres viennent de la base ; quand la donnée manque (pas de paiement, pas d’échéance), l’interface le dit simplement.

---

## 2. Composition

| Bloc | Rôle | Données réelles |
|---|---|---|
| **Cockpit** (pleine largeur, sombre) | Statut en direct, horloge de Maroua, métriques d’entrée, dernière rentrée d’argent, prochaine échéance | `ordreReparation` non clôturés, `paiement` le plus récent, facture avec `montantRestant > 0` |
| **Rail des 9 étapes** | Répartition des dossiers actifs dans le processus | `ordreReparation.groupBy(etape)` où statut ≠ CLOTURE |
| **Signal caisse** | Évolution des encaissements sur 7 mois + lecture au survol/focus + derniers mouvements | `paiement` (agrégats mensuels, méthode, 3 derniers) ; `facture` impayée |
| **À traiter maintenant** | File d’attention classée : attente, bon de commande, facture, picklists, stock | `ordreReparation`, `picklist`, `facture`, `piece` |
| **Dossiers en mouvement** | Progression réelle de chaque véhicule sur les 9 étapes, statut, mise à jour | `ordreReparation` actifs + véhicule + client |
| **Stock atelier** | 37 références, 412 unités, 0 rupture ; champ de barres (une barre = une référence) + top 3 | `piece.quantiteEnStock`, `seuilAlerte` |
| **Raccourcis** | Nouvelle fiche, bons de commande, recouvrement, modèles de facturation | compteurs réels (9 bons reçus, 35 000 FCFA à suivre) |
| **Bandeau de contexte** | Main-d’œuvre 10 000 FCFA/h, 65 clients, 122 véhicules, 5 utilisateurs actifs, fiches ouvertes ce mois | `client`, `vehicle`, `user`, `ordreReparation` |

### Mise en page

- **Asymétrie 8 / 4** : la caisse et le flux occupent les 2/3 ; les priorités, le stock et les raccourcis les 1/3.
- **Pas de grille de cartes identiques** : cockpit, panneau de caisse, file de priorités, liste de progression, champ de stock et raccourcis ont chacun leur forme.
- **Un seul moment fort** : le cockpit sombre et son rail lumineux ; le reste est clair, calme, lisible.
- **Sage Garden conservé** : vert sage, jaune signal, crème ; le cockpit est une extension « forêt profonde » des tokens, pas un autre monde.
- **Mobile** : le cockpit reste compact (statut, titre, CTA, deux mini-panneaux, rail scrollable) ; « À traiter » passe avant « Signal caisse » ; les dossiers s’empilent en cartes de progression ; aucune largeur ne déborde (0 px à 390 px).

---

## 3. Dynamique

- **Horloge live** : heure de Maroua (`Africa/Douala`) rafraîchie chaque seconde.
- **Auto-refresh** : toutes les 60 s, uniquement quand l’onglet est visible ; `router.refresh()` recharge les données serveur sans recharger la page. L’état affiche « Synchronisé à HH:mm ».
- **Bouton Actualiser** : refresh manuel avec état de transition, sans perte de scroll.
- **Graphique interactif** : survol, focus clavier, clic sur une colonne ; la lecture au-dessus du graphique affiche le mois, le nombre de paiements et le montant. Chaque colonne est un vrai bouton accessible (`aria-label`).
- **Barres animées** : montée en cascade au chargement ; la barre du mois en cours est ambrée, les autres vertes.
- **Rail atelier** : les étapes actives s’allument (compteur dans un nœud ambré, pulsation), les étapes vides restent discrètes.
- **Dossiers** : segments complétés / étape courante ; chaque ligne ouvre l’ordre de réparation.
- **Mouvement réduit** : toutes les animations (scan du cockpit, pulsation, barres, ping des étapes) sont désactivées ; les barres restent visibles en état final.
- **Transparence réduite** : les surfaces du cockpit redeviennent opaques.

---

## 4. Couche de données

`src/lib/actions/dashboard.ts` — `getDashboardStats()` reste une server action protégée par `exigerRole(["ADMIN"])`. Aucune migration, aucun nouveau modèle.

Requêtes ajoutées (toutes en `Promise.all`) :

- répartition des OR par statut ; étapes actives (`groupBy etape`, statut ≠ CLOTURE) ;
- dossiers actifs (8 max, tri `updatedAt`) avec véhicule + client ;
- pièces : références en stock, unités, ruptures, alertes seuil, échantillon complet pour le champ de barres ;
- paiements : mois courant, mois précédent, cumul, série 7 mois avec nombre de paiements, répartition par méthode, 3 derniers ;
- factures : montant restant, nombre, prochaine échéance, factures en attente ;
- picklists à valider, bons actifs ;
- clients, véhicules, utilisateurs actifs, fiches ouvertes ce mois.

Les dates sont sérialisées en ISO pour les composants clients (horloge, graphique, actualisation). La page est `force-dynamic`.

### Snapshot de vérification (20/12/2026)

- 7 dossiers en mouvement : 2 en cours, 5 en attente ; 4 en enregistrement, 3 en bon de commande.
- 99 500 FCFA encaissés en décembre (3 paiements) contre 269 500 FCFA en novembre → **−63,1 %** ; cumul 7 mois : 369 000 FCFA (7 paiements, pic novembre).
- 35 000 FCFA à encaisser sur 1 facture, échéance 01/01/2027.
- Stock : 37 références, 412 unités, 0 rupture, 0 alerte seuil.
- 9 bons de commande reçus ; 0 picklist à valider ; 65 clients ; 122 véhicules ; 5 utilisateurs actifs.

Ces valeurs évoluent en direct ; elles ne sont pas codées en dur.

---

## 5. Accessibilité et robustesse

- Titre de page unique (`h1`) ; sections en `h2` ; pas de kicker décoratif au-dessus du titre.
- Rail des étapes : liste ordonnée, compteurs doublés en texte lecteur d’écran ; nœuds visuels `aria-hidden`.
- Graphique : groupe de boutons avec `aria-label` par mois ; lecture `aria-live="polite"`.
- Progression des dossiers : `role="img"` + `aria-label` « X étapes sur 9 — étape » ; lien avec libellé complet.
- Liens et boutons : focus ring global, zones cliquables ≥ 36–44 px, libellés explicites.
- Contrastes : texte principal sur cockpit `#f5faf5` / `#0b1813` ; texte secondaire `#b3c9b9` ; badges ambre sur fond sombre et clair.
- Aucun débordement horizontal (0 px desktop et mobile), aucune erreur console.
- `prefers-reduced-motion` et `prefers-reduced-transparency` respectés.
- `npm run build` et `npx tsc --noEmit` passent.

---

## 6. Fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/actions/dashboard.ts` | Agrégats réels : atelier, caisse, stock, dettes, activité |
| `src/app/(app)/dashboard/page.tsx` | Orchestration serveur + grille 8/4 responsive |
| `src/app/dashboard.css` | Cockpit, rail, graphique, progression, champ de stock, mouvement réduit |
| `src/components/dashboard/cockpit-hero.tsx` | Cockpit client : horloge, auto-refresh, mini-panneaux, rail |
| `src/components/dashboard/cashflow-signal.tsx` | Graphique interactif, lecture, dernière activité |
| `src/components/dashboard/priority-radar.tsx` | File « À traiter maintenant » |
| `src/components/dashboard/dossiers-mouvement.tsx` | Liste de progression des dossiers actifs |
| `src/components/dashboard/stock-actions.tsx` | Stock atelier + raccourcis |
| `src/components/dashboard/dashboard-utils.ts` | Étapes, statuts, méthodes, formatage FCFA/dates |
| `src/app/globals.css` | Importe `dashboard.css` |
| `docs/dashboard/apercus/` | Aperçus desktop, sombre et mobile |

Les anciens composants (`DashboardStatCard`, `RevenueOverviewCard`, `admin-dashboard-cards.tsx`) restent dans le dépôt pour d’autres écrans éventuels ; le dashboard n’en dépend plus.

---

## 7. Ce que je propose ensuite (pour aller plus loin)

1. **Objectifs et seuils réglables** dans Paramètres (objectif de caisse mensuel, seuil d’immobilisation d’un dossier, seuil d’alerte stock par défaut) : les barres et priorités pourraient alors afficher un « reste à faire » utile, sans chiffre inventé.
2. **Alertes d’ancienneté** : signaler les dossiers dont `updatedAt` dépasse X jours (donnée déjà disponible) et les factures échues → notifications + compteur dans la sidebar.
3. **Écran atelier / mode TV** : plein écran sur un écran au garage, auto-refresh 15 s, typographie agrandie, rotation optionnelle caisse / flux.
4. **Cockpits par rôle** : réception, magasin, contrôleur ont déjà leurs espaces ; on peut leur donner la même lecture « ce que je dois faire maintenant » avec leurs propres données.
5. **Temps réel** : passer le refresh 60 s à SSE/WebSocket pour les paiements et changements d’étape, avec notification discrète.
6. **Historique et comparaison N-1** : les 7 mois actuels sont un bon début ; ajouter l’année précédente et l’export PDF du rapport mensuel.
7. **Actions en un clic depuis les priorités** : confirmer un bon de commande, envoyer une relance, ouvrir le dossier bloqué, sans quitter le cockpit.
8. **Santé stock** : suivre la couverture en jours par référence (mouvements sortants) et alerter avant la rupture, maintenant que le champ de stock est en place.

Ces propositions n’ont pas été implémentées pour ne pas inventer de règles métier ni modifier le schéma : elles sont prêtes à être priorisées avec toi.

---

## 8. Skill `dashboard` téléchargé le 20/12/2026

Le skill **`dashboard`** (ericrisco/rsc-harness, MIT, 744 ★) est installé dans `.agents/skills/dashboard/` et `~/.dsh/skills/dashboard/`. Il apporte la discipline KPI : une north-star, 5–9 tuiles, une décision par tuile, un comparatif, un propriétaire, une cadence et un graphique justifié. Le contrat CPS correspondant est dans [`docs/dashboard/dashboard.yaml`](dashboard/dashboard.yaml) et passe `scripts/verify.sh` (7 tuiles, 1 north-star). L’audit complet — ce qui est déjà aligné, les écarts (north-star pas encore un bloc numérique, historique manquant, seuils à valider, sémantique de l’ambre) et les propositions — est dans [`DASHBOARD-SKILL.md`](DASHBOARD-SKILL.md).

Les postes métier **réception** et **contrôle** (fiches 01–13), l’autocomplétion client/véhicule et la refonte des signatures sont décrits dans [`DESIGN-POSTES.md`](DESIGN-POSTES.md). Le skill anti-slop `unslop-anything` et son scan sont dans [`AUDIT-UNSLOP.md`](AUDIT-UNSLOP.md).
