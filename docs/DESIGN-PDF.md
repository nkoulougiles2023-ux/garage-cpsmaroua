# CPS Maroua — Charte des documents PDF générés

**Date :** 19 décembre 2026  
**Règle :** tous les PDF générés par l’application interne partagent une **charte unique**, tiennent sur **une seule page A4**, remplissent la page sans grands vides, et gardent des **sections aérées et régulières**.

Aperçu d’ensemble : [`docs/pdf/apercus/planche-uniformite.png`](pdf/apercus/planche-uniformite.png)  
Comparatif avant/après : [`docs/pdf/apercus/avant-apres.png`](pdf/apercus/avant-apres.png)

---

## 1. Ce qui a été corrigé

Avant :

- le **rapport d’expertise** débordait sur **2 pages** (page 2 réduite aux signatures) ;
- la **fiche de diagnostic** s’arrêtait au milieu de la page (grand vide avant le pied) ;
- le **bordereau de livraison**, le **bon de commande**, le **devis**, la **facture** et la **proforma** laissaient eux aussi de grands blancs ;
- les documents **OR, picklist, clôture, facture historique, attestation, bordereau de sortie** utilisaient une **autre identité** (logo rond, titres verts, autre pied de page) et parfois un format de page différent (picklist 595 × 700 pt) ;
- les marges, tailles de titres et densités variaient fortement d’un document à l’autre.

Après :

- **13 modèles** vérifiés : **13/13 tiennent sur 1 page A4** (595 × 842 pt) ;
- même **bannière officielle** `CPS1.png`, même **pied de page légal** `CPS2.png` ;
- même **en-tête centré** : titre, filet vert, référence à gauche, « Maroua le … » à droite ;
- même **zone utile** : le contenu commence à **113 pt** et se termine au pied de page, à **769 pt** (fiche d’enregistrement : 745 pt) ;
- sections réparties avec des **gaps réguliers** (`justifyContent: "space-between"`), signatures ancrées en bas de page ;
- plus aucun contenu tronqué ni déplacé sur une page 2 dans les dossiers réels.

---

## 2. Anatomie commune

| Élément | Standard |
|---|---|
| Format | A4 portrait 595 × 842 pt, 1 page |
| Marges | 30 pt gauche/droite, 22 pt haut, 74 pt bas |
| Bannière | `public/CPS1.png`, pleine largeur |
| Pied de page | `public/CPS2.png`, image officielle fixe |
| En-tête | `EnteteDocument` : titre 16 pt Helvetica-Bold centré, filet vert 44 × 2 pt, ligne référence / date 8 pt |
| Titre de section | 9 pt Helvetica-Bold, capitales, vert CPS `#2f4a3a`, filet inférieur 0,8 pt |
| Cartes d’information | Bordure 0,8 pt `#333`, padding 7–10 pt, fond `#fafaf8` |
| Tableaux | En-tête `#ececea`, bordures 0,8 pt, lignes 8,3–8,6 pt, padding vertical 5–6 pt |
| Totaux | Lignes de synthèse + bandeau vert foncé « NET À PAYER » / « TOTAL GÉNÉRAL » / « SOLDE AUTORISÉ » |
| Signatures | `BlocSignature` : libellé, image ou espace réservé, filet, nom ; ancrées en bas |
| Couleurs | Encre `#111`, gris `#555`, vert CPS `#2f4a3a`, filets `#333` |

### Le principe de remplissage

`CpsPage` enveloppe le contenu dans un conteneur `flexGrow: 1, flexDirection: column`.
Chaque modèle regroupe ses blocs logiques (en-tête, cartes, tableaux, totaux, signatures) dans un conteneur `justifyContent: "space-between"`. Résultat :

- les blocs sont **répartis uniformément** sur la hauteur utile ;
- les signatures restent **en bas** de la page, pas au milieu ;
- il ne reste **ni demi-page blanche, ni sections collées** ;
- si le contenu grandit, l’espace libre se réduit d’abord, puis le **mode compact** s’enclenche.

Le contenu n’est jamais tronqué. Les modes compacts réduisent uniquement les paddings, la taille des lignes de tableau et l’espace des signatures.

---

## 3. Les 13 documents unifiés

| # | Document | Modèle | Avant | Après |
|---|---|---|---|---|
| 1 | Fiche de contrôle entrée véhicule | `cps/fiche-enregistrement.tsx` | 1 page, dense | 1 page, en-tête unifié |
| 2 | Rapport d’expertise technique | `cps/fiche-expertise.tsx` | **2 pages** | **1 page**, sections en 2 colonnes |
| 3 | Fiche de diagnostic | `cps/fiche-diagnostic.tsx` | 1 page à moitié vide | 1 page remplie et structurée |
| 4 | Devis | `cps/document-commercial.tsx` | 1 page, grand vide | 1 page équilibrée |
| 5 | Accusé de réception bon de commande | `cps/bon-commande.tsx` | 1 page, vide en bas | 1 page remplie |
| 6 | Facture proforma | `cps/document-commercial.tsx` | 1 page, grand vide | 1 page équilibrée |
| 7 | Facture du processus | `cps/document-commercial.tsx` | 1 page, grand vide | 1 page équilibrée |
| 8 | Bordereau de livraison | `cps/bordereau-livraison.tsx` | 1 page à moitié vide | 1 page, carte véhicule + tableau |
| 9 | Ordre de réparation | `or-pdf.tsx` | ancienne identité, 595 × 700 | **identité CPS**, 1 page A4 |
| 10 | Bon de sortie pièces (picklist) | `picklist-pdf.tsx` | ancienne identité, 595 × 700 | **identité CPS**, 1 page A4 |
| 11 | Fiche de clôture | `cloture-pdf.tsx` | ancienne identité + vide | **identité CPS**, synthèse + 1 page |
| 12 | Facture historique (`/factures`) | `facture-pdf.tsx` | ancienne identité + vide | **identité CPS**, 1 page équilibrée |
| 13 | Attestation de services faits | `attestation-pdf.tsx` | ancienne identité + vide | **identité CPS**, 1 page équilibrée |

Bonus : **Bordereau de sortie avec solde** (`bordereau-sortie-pdf.tsx`) a également été migré sur la même charte (testé sur données synthétiques avec 6 échéances → 1 page).

Les anciens styles visuels de `shared-styles.ts` ne sont plus utilisés par les modèles : seuls `formatDate()` et `formatMontant()` restent importés. Tous les PDF passent désormais par `cps/kit.tsx`.

---

## 4. Densité automatique

| Document | Déclencheur du mode compact | Effet |
|---|---|---|
| Devis / facture / proforma | plus de 6 lignes | lignes de tableau 7,6 pt, padding réduit, signatures compactes |
| Bordereau de livraison | plus de 8 lignes | lignes 3,5 pt de padding, intro et signatures compactes |
| Fiche de diagnostic | plus de 8 tâches | lignes compactes, signatures compactes |
| Attestation | plus de 8 pièces | lignes 7,8 pt, signatures compactes |
| Ordre de réparation | plus de 10 lignes (pannes + interventions + pièces) | lignes 7,7 pt, padding 3 pt, signatures compactes |
| Picklist | plus de 9 lignes (pièces + tâches) | lignes 7,8 pt, signatures compactes |
| Fiche de clôture | plus de 10 lignes | lignes 7,8 pt, signatures compactes |
| Facture historique | plus de 9 lignes | lignes 7,7 pt, signatures compactes |
| Rapport d’expertise | volume de constats > 1 850 caractères | texte 7,9 pt / interligne 1,30, marges de rangées réduites |

Le rapport d’expertise place désormais les constats en **deux colonnes** (5 rangées) : les 9 rubriques + les recommandations tiennent sur une page, avec des interlignes confortables. La conclusion et les signatures restent pleine largeur.

---

## 5. Correctifs de contenu associés

- **Fiche de diagnostic** : intitulés raccourcis pour éviter les mots coupés (« Partenaire / chauffeur », « Prochain contrôle »), tâches, accessoires et outils regroupés dans des cartes lisibles.
- **Expertise** : « 1re mise en circulation », identité du véhicule en carte, mission/analyse côte à côte, constats en deux colonnes, recommandations intégrées à la dernière rangée, pièces à prévoir conservées.
- **Bordereau de livraison** : ajout d’une carte structurée Client / Véhicule / Service / Date / Livré par / Statut ; les lignes et l’observation sont conservées.
- **OR** : cartes Véhicule, Client, Chauffeur, État à l’entrée ; lot de bord et prochaine vidange restent affichés s’ils existent ; pannes, interventions, pièces et total main d’œuvre conservés.
- **Picklist** : totaux dans un encadré à droite, total général en bandeau vert, trois signatures (chauffeur, contrôleur, admin) alignées.
- **Fiche de clôture** : ajout d’une synthèse (nb interventions, nb pièces, total pièces) pour équilibrer la page ; interventions par section conservées.
- **Facture historique** : informations sur les services rendus, détail pièces/main d’œuvre, récapitulatif, payé/reste/statut, mentions DOIT et garantie conservés.
- **Attestation** : références véhicule, détail des prestations, calcul TVA/retenue, montant en lettres et signature directeur conservés.
- **Bordereau de sortie** : client/véhicule, montants, échéancier avec cumul, engagement et signatures conservés.

---

## 6. Vérifications

### Pages réelles (dossier OR-2026-011 + documents liés)

| Document | Pages | minY | maxY |
|---|---|---|---|
| Fiche de contrôle entrée | 1 | 113 | 745 |
| Rapport d’expertise | 1 | 113 | 769 |
| Fiche de diagnostic | 1 | 113 | 769 |
| Devis | 1 | 113 | 769 |
| Bon de commande | 1 | 113 | 769 |
| Facture proforma | 1 | 113 | 769 |
| Facture processus | 1 | 113 | 769 |
| Bordereau de livraison | 1 | 113 | 769 |
| Ordre de réparation | 1 | 113 | 769 |
| Picklist | 1 | 113 | 769 |
| Fiche de clôture | 1 | 113 | 769 |
| Facture historique | 1 | 113 | 769 |
| Attestation | 1 | 113 | 769 |

Tous : **A4 595 × 842 pt**, en-tête à 113 pt, pied de page officiel à 769 pt.

### Volumes chargés (données synthétiques)

- Devis réel + 10 lignes supplémentaires (11 lignes) → **1 page** (mode compact).
- Bordereau de livraison 14 lignes → **1 page** (mode compact).
- Diagnostic 12 tâches + accessoires longs → **1 page** (mode compact).
- Attestation 16 pièces → **1 page** (mode compact).
- Picklist 8 pièces + 8 tâches (16 lignes) → **1 page**.
- Clôture 6 interventions + 8 pièces → **1 page**.
- Bordereau de sortie 6 échéances → **1 page**.

> Pour des volumes exceptionnels dépassant la capacité d’une page (par exemple plus de 20 lignes de pièces dans un même OR), aucun contenu n’est supprimé : le flux continue proprement sur la page suivante au lieu d’être écrasé ou coupé. Les dossiers réels actuels tiennent tous sur une page.

### Technique

- `npx tsc --noEmit` : OK.
- `npm run build` : OK.
- Tous les endpoints PDF testés en local puis en production : HTTP 200, `Content-Type: application/pdf`.
- Aucun avertissement de composant React-PDF (le nœud texte parasite du modèle commercial a été supprimé).

---

## 7. Fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/pdf/cps/kit.tsx` | `CpsPage` (corps flex), `EnteteDocument`, `BlocSignature` (+ compact), styles partagés |
| `src/lib/pdf/cps/fiche-expertise.tsx` | Rapport d’expertise 1 page, constats en 2 colonnes, densité auto |
| `src/lib/pdf/cps/fiche-diagnostic.tsx` | Fiche de diagnostic structurée et remplie |
| `src/lib/pdf/cps/fiche-enregistrement.tsx` | En-tête unifié |
| `src/lib/pdf/cps/document-commercial.tsx` | Devis / facture / proforma + en-tête unifié + mode compact |
| `src/lib/pdf/cps/bon-commande.tsx` | BC sur une page équilibrée |
| `src/lib/pdf/cps/bordereau-livraison.tsx` | BL avec carte d’informations et remplissage |
| `src/lib/pdf/or-pdf.tsx` | OR migré sur la charte CPS |
| `src/lib/pdf/picklist-pdf.tsx` | Picklist migré sur la charte CPS, A4 |
| `src/lib/pdf/cloture-pdf.tsx` | Clôture migrée + synthèse |
| `src/lib/pdf/facture-pdf.tsx` | Facture historique migrée |
| `src/lib/pdf/attestation-pdf.tsx` | Attestation migrée |
| `src/lib/pdf/bordereau-sortie-pdf.tsx` | Bordereau de sortie migré |
| `docs/pdf/apercus/` | Aperçus avant/après et planche des 13 modèles |

---

## 8. Contrôle rapide d’un nouveau PDF

1. Générer le PDF depuis l’application.
2. Vérifier : **1 page**, A4, bannière CPS1, pied CPS2, titre centré + filet, référence/date.
3. Vérifier que la dernière signature est proche du pied de page (≈ 769 pt) et qu’aucun grand vide ne subsiste au milieu.
4. Vérifier qu’aucune ligne de tableau ne touche la bordure ou ne déborde sur une 2e page.
5. En cas de volume plus grand : le mode compact doit s’enclencher ; sinon ajuster le seuil dans le modèle concerné.

Script d’audit utilisé : `tools/pdf-audit-download.mjs` + contrôle PyMuPDF (pages, minY/maxY, taille A4).
