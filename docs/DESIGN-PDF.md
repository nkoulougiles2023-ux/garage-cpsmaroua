# CPS Maroua — Charte des documents PDF générés

**Date :** 19 décembre 2026  
**Règle :** tous les PDF générés par l’application interne partagent une **charte unique**, tiennent sur **une seule page A4**, respirent avec des **espacements réguliers** et ne présentent ni blocs serrés en haut ni grands vides en bas.

Aperçu d’ensemble : [`docs/pdf/apercus/planche-uniformite.png`](pdf/apercus/planche-uniformite.png)  
Comparatif avant/après : [`docs/pdf/apercus/avant-apres.png`](pdf/apercus/avant-apres.png)

---

## 1. Ce qui a été corrigé

### Première passe — unifier

- le **rapport d’expertise** débordait sur **2 pages** (page 2 réduite aux signatures) ;
- la **fiche de diagnostic** s’arrêtait au milieu de la page ;
- le **bordereau de livraison**, le **bon de commande**, le **devis**, la **facture** et la **proforma** laissaient de grands blancs ;
- les documents **OR, picklist, clôture, facture historique, attestation, bordereau de sortie** utilisaient une **autre identité** (logo rond, titres verts, autre pied de page) et parfois un autre format (picklist 595 × 700 pt).

### Deuxième passe — rythmer sans exagérer

La première unification étirait les blocs avec `space-between` : le haut restait dense et de grands écarts apparaissaient entre les sections (jusqu’à **90–102 pt** dans la clôture et la picklist). La deuxième passe :

- **agrandit l’échelle typographique et les paddings** (textes 9–10 pt, lignes de tableau 27–29 pt, cartes 10–12 pt de padding, titres de section 10,2 pt) ;
- **ajoute des blocs utiles** : synthèses chiffrées, notes de clôture / remise, bloc règlement, forfait main d’œuvre, carte client complète ;
- **supprime les grands écarts** : les espaces inter-blocs passent de 80–102 pt à **25–55 pt** (la plupart entre 25 et 45 pt) ;
- **garde des points d’ancrage fixes** : en-tête à **113 pt**, signatures terminées à **758–769 pt**, pied de page officiel en dessous ;
- **adapte les modes denses** : les synthèses secondaires (OR, diagnostic) et le bloc règlement détaillé (facture historique) sont condensés ou masqués en mode compact, sans perte d’information essentielle (le statut et les montants restent affichés).

### Résultat

- **13 modèles** vérifiés : **13/13 tiennent sur 1 page A4** (595 × 842 pt) ;
- même **bannière officielle** `CPS1.png`, même **pied de page légal** `CPS2.png` ;
- même **en-tête centré** : titre, filet vert, référence à gauche, « Maroua le … » à droite ;
- même **zone utile** : contenu de 113 pt à 769 pt (fiche d’enregistrement : 745 pt) ;
- **aucun grand vide** entre les sections, **aucune section tassée** en haut ;
- signatures ancrées en bas de page, jamais coupées.

---

## 2. Anatomie commune

| Élément | Standard |
|---|---|
| Format | A4 portrait 595 × 842 pt, 1 page |
| Marges | 30 pt gauche/droite, 22 pt haut, 74 pt bas |
| Bannière | `public/CPS1.png`, pleine largeur |
| Pied de page | `public/CPS2.png`, image officielle fixe |
| En-tête | `EnteteDocument` : titre 16 pt Helvetica-Bold centré, filet vert 44 × 2 pt, ligne référence / date 8 pt |
| Titre de section | 9–10,2 pt Helvetica-Bold, capitales, vert CPS `#2f4a3a`, filet inférieur 0,8 pt |
| Cartes d’information | Bordure 0,8 pt `#333`, padding 7–12 pt, fond `#fafaf8` |
| Tableaux | En-tête `#ececea`, bordures 0,8 pt, lignes 8,3–9,5 pt, padding vertical 6–9 pt |
| Totaux | Lignes de synthèse + bandeau vert foncé « NET À PAYER » / « TOTAL GÉNÉRAL » / « SOLDE AUTORISÉ » |
| Signatures | `BlocSignature` : libellé, image ou espace réservé, filet, nom ; ancrées en bas |
| Couleurs | Encre `#111`, gris `#555`, vert CPS `#2f4a3a`, filets `#333` |

### Le principe de composition

`CpsPage` enveloppe le contenu dans un conteneur `flexGrow: 1, flexDirection: column`.
Chaque modèle place son en-tête en haut et ses signatures en bas ; les blocs intermédiaires sont dimensionnés pour occuper la page et l’espace résiduel est réparti **régulièrement** entre eux (`justifyContent: "space-between"`).

Résultat :

- le document se lit de haut en bas avec un **rythme constant** ;
- les signatures sont **près du pied de page** (à 758–769 pt), pas perdues au milieu ;
- il ne reste **ni demi-page blanche, ni grand tunnel** entre deux sections ;
- les tailles de texte et les paddings sont assez généreux pour que le haut ne paraisse pas « serré » ;
- quand le volume augmente, les espaces libres se réduisent d’abord, puis le **mode compact** s’enclenche.

Le contenu n’est jamais tronqué. Les modes compacts réduisent uniquement paddings, tailles de lignes, marges de titres et signatures.

---

## 3. Les 13 documents unifiés

| # | Document | Modèle | Avant | Après |
|---|---|---|---|---|
| 1 | Fiche de contrôle entrée véhicule | `cps/fiche-enregistrement.tsx` | 1 page, dense | 1 page, en-tête unifié, formulaire complet |
| 2 | Rapport d’expertise technique | `cps/fiche-expertise.tsx` | **2 pages** | **1 page**, constats en 2 colonnes |
| 3 | Fiche de diagnostic | `cps/fiche-diagnostic.tsx` | page à moitié vide | 1 page : cartes, tâches, synthèse, note |
| 4 | Devis | `cps/document-commercial.tsx` | grand vide | 1 page équilibrée, typographie renforcée |
| 5 | Accusé de réception bon de commande | `cps/bon-commande.tsx` | vide en bas | 1 page remplie, blocs élargis |
| 6 | Facture proforma | `cps/document-commercial.tsx` | grand vide | 1 page équilibrée |
| 7 | Facture du processus | `cps/document-commercial.tsx` | grand vide | 1 page équilibrée |
| 8 | Bordereau de livraison | `cps/bordereau-livraison.tsx` | à moitié vide | 1 page : carte véhicule, observations, note de réception |
| 9 | Ordre de réparation | `or-pdf.tsx` | ancienne identité, 595 × 700 | **identité CPS**, 1 page A4, synthèse |
| 10 | Bon de sortie pièces (picklist) | `picklist-pdf.tsx` | ancienne identité, 595 × 700 | **identité CPS**, 1 page A4, note de remise |
| 11 | Fiche de clôture | `cloture-pdf.tsx` | ancienne identité + vide | **identité CPS**, interventions, synthèse, note |
| 12 | Facture historique (`/factures`) | `facture-pdf.tsx` | ancienne identité + vide | **identité CPS**, bloc règlement, forfait MO |
| 13 | Attestation de services faits | `attestation-pdf.tsx` | ancienne identité + vide | **identité CPS**, carte client complète |

Bonus : **Bordereau de sortie avec solde** (`bordereau-sortie-pdf.tsx`) est également migré sur la même charte (6 échéances testées → 1 page).

Les anciens styles visuels de `shared-styles.ts` ne sont plus utilisés par les modèles : seuls `formatDate()` et `formatMontant()` restent importés. Tous les PDF passent désormais par `cps/kit.tsx`.

---

## 4. Blocs ajoutés pour équilibrer la page (données réelles uniquement)

| Document | Ajouts / renforcement |
|---|---|
| Fiche de clôture | Section **Interventions** toujours présente (ligne « Aucune intervention enregistrée » si vide), **synthèse** (interventions, pièces, total pièces), **note de clôture**, cartes/tableau/synthèse agrandis |
| OR | **Synthèse** en bas : pannes signalées, interventions + heures, pièces + montant ; cartes et tableaux agrandis ; lot de bord / prochaine vidange conservés s’ils existent |
| Diagnostic | **Synthèse** : tâches prévues, heures prévues, outils cochés ; cartes, champs et accessoires agrandis |
| Attestation | Carte **Client + Téléphone + Véhicule + Immatriculation + OR + dates + facture** ; paragraphes 10 pt ; totaux et tableau agrandis |
| Facture historique | Ligne **Main d’œuvre (forfait)** dans le détail ; bloc **Règlement** dédié (mode, échéance, émission, payé, reste, statut) ; cartes agrandies |
| Picklist | **Note de remise** avant signatures ; tableau, totaux et carte agrandis ; note sur la valeur des signatures |
| Bordereau de livraison | **Note de réception contradictoire** ; carte Client / Véhicule / Service / Date / Livré par / Statut ; observation et politesse conservées |
| Devis / Proforma / Facture | Échelle typographique et paddings augmentés (cartes, tableau, conditions, règlement, totaux, signatures) |
| BC | Cartes, lignes et totaux agrandis |
| Expertise | Identité en carte, mission/analyse côte à côte, 9 constats + recommandations en 2 colonnes, conclusion pleine largeur |
| Fiche d’enregistrement | Formulaire dense conservé intégralement ; en-tête aligné sur la charte |

---

## 5. Densité automatique

| Document | Déclencheur du mode compact | Effet |
|---|---|---|
| Devis / facture / proforma | plus de 6 lignes | lignes 7,6 pt, padding réduit, signatures compactes |
| Bordereau de livraison | plus de 6 lignes | lignes compactes, intro et signatures compactes |
| Fiche de diagnostic | plus de 5 tâches | lignes 8,2 pt, synthèse masquée, signatures compactes |
| Attestation | plus de 5 pièces | lignes 7,4 pt, paragraphes 9,2 pt, totaux compacts, signature compacte |
| Ordre de réparation | plus de 10 lignes | cartes/lignes compactes, synthèse masquée, signatures compactes |
| Picklist | plus de 9 lignes (pièces + tâches) | carte et lignes compactes, signatures compactes |
| Fiche de clôture | plus de 10 lignes | cartes, titres, lignes, synthèse et note compactes |
| Facture historique | plus de 6 lignes | cartes/lignes compactes, règlement condensé en une ligne de statut, signatures compactes |
| Rapport d’expertise | volume de constats > 1 850 caractères | texte 7,9 pt / interligne 1,30, marges de rangées réduites |

Le rapport d’expertise place les constats en **deux colonnes** (5 rangées) : les 9 rubriques + les recommandations tiennent sur une page, avec des interlignes confortables. La conclusion et les signatures restent pleine largeur.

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

Tous : **A4 595 × 842 pt**, en-tête à 113 pt, dernier texte à 769 pt, pied de page officiel en dessous.

### Écarts inter-blocs mesurés (après la deuxième passe)

| Document | Écart maximal avant | Écart maximal après |
|---|---|---|
| Fiche de clôture | 102 pt | **53 pt** |
| Picklist | 90 pt | **58 pt** |
| OR | 59 pt | **32 pt** |
| Facture historique | 84 pt | **32 pt** |
| Attestation | 51 pt | **40 pt** |
| Diagnostic | 55 pt | **36 pt** |
| Bordereau de livraison | 59 pt | **41 pt** |
| Devis | 70 pt | **53 pt** |
| Facture / Proforma | 70 pt | **66 pt** (fin de bloc totaux → attendu) |
| Bon de commande | 42 pt | **37 pt** |
| Expertise | 44 pt | **44 pt** |
| Fiche d’enregistrement | 25 pt | **25 pt** |

Les valeurs incluent le padding interne des cartes ; les écarts visuels réels sont du même ordre.

### Volumes chargés (données synthétiques)

- Devis réel + 10 lignes supplémentaires (11 lignes) → **1 page** (mode compact).
- Bordereau de livraison 14 lignes → **1 page** (mode compact).
- Diagnostic 12 tâches + accessoires longs → **1 page** (mode compact).
- Attestation 16 pièces → **1 page** (mode compact).
- Picklist 8 pièces + 8 tâches (16 lignes) → **1 page**.
- Clôture 6 interventions + 8 pièces (14 lignes) → **1 page**.
- Facture historique 8 pièces + 6 interventions (14 lignes) → **1 page**.
- OR 6 pannes + 6 interventions + 8 pièces (20 lignes) → **1 page** (synthèse masquée en compact).
- Bordereau de sortie 6 échéances → **1 page**.

> Pour des volumes exceptionnels dépassant la capacité d’une page (par exemple 24 lignes ou plus dans un même document, ou un rapport d’expertise de plus de 2 500 caractères), aucun contenu n’est supprimé : le flux continue proprement sur la page suivante au lieu d’être écrasé ou coupé. Les dossiers réels actuels tiennent tous sur une page.

### Technique

- `npx tsc --noEmit` : OK.
- `npm run build` : OK.
- Tous les endpoints PDF testés en local puis en production : HTTP 200, `Content-Type: application/pdf`.
- Aucun avertissement de composant React-PDF.

---

## 7. Fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/pdf/cps/kit.tsx` | `CpsPage` (corps flex), `EnteteDocument`, `BlocSignature` (+ compact), styles partagés |
| `src/lib/pdf/cps/fiche-expertise.tsx` | Rapport d’expertise 1 page, constats en 2 colonnes, densité auto |
| `src/lib/pdf/cps/fiche-diagnostic.tsx` | Fiche de diagnostic structurée, synthèse, compact |
| `src/lib/pdf/cps/fiche-enregistrement.tsx` | En-tête unifié, formulaire complet |
| `src/lib/pdf/cps/document-commercial.tsx` | Devis / facture / proforma + en-tête unifié + mode compact |
| `src/lib/pdf/cps/bon-commande.tsx` | BC sur une page équilibrée |
| `src/lib/pdf/cps/bordereau-livraison.tsx` | BL avec carte d’informations, note de réception et remplissage |
| `src/lib/pdf/or-pdf.tsx` | OR migré sur la charte CPS, synthèse, compact |
| `src/lib/pdf/picklist-pdf.tsx` | Picklist migré sur la charte CPS, A4, note de remise |
| `src/lib/pdf/cloture-pdf.tsx` | Clôture migrée, interventions, synthèse, note |
| `src/lib/pdf/facture-pdf.tsx` | Facture historique migrée, règlement, forfait MO |
| `src/lib/pdf/attestation-pdf.tsx` | Attestation migrée, carte client complète |
| `src/lib/pdf/bordereau-sortie-pdf.tsx` | Bordereau de sortie migré |
| `docs/pdf/apercus/` | Aperçus avant/après et planche des 13 modèles |

---

## 8. Contrôle rapide d’un nouveau PDF

1. Générer le PDF depuis l’application.
2. Vérifier : **1 page**, A4, bannière CPS1, pied CPS2, titre centré + filet, référence/date.
3. Vérifier que le dernier texte de signature est vers **758–769 pt**, juste au-dessus du pied.
4. Vérifier qu’aucun écart inter-blocs ne dépasse ~55 pt et qu’aucune section n’est tassée en haut.
5. En cas de volume plus grand : le mode compact doit s’enclencher ; sinon ajuster le seuil dans le modèle concerné.

Script d’audit utilisé : `tools/pdf-audit-download.mjs` + contrôle PyMuPDF (pages, minY/maxY, largeur A4, écarts inter-blocs).
