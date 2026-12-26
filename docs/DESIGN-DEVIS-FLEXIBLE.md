# Devis flexible — main-d’œuvre au forfait, TVA et IR optionnels

**Date :** 26 décembre 2026  
**Zone :** poste contrôle → dossier → **Fiche 04 · Devis client** (et documents qui en découlent : BC, proforma, facture finale).  
**Demande :** devis modifiables ; suppression de la colonne « Heures » ; ligne de main-d’œuvre en bas, au prix unique saisi par le contrôleur ; TVA (19,25 %) et IR (5,5 %) facultatifs, à conserver ou retirer au bon vouloir du contrôleur.

---

## 1. Ce qui change pour le contrôleur

### 1.1 Le devis est modifiable

- Le bouton **« Modifier le devis »** est disponible sur tout devis existant — **brouillon, accepté, ou déjà facturé et payé**. Un devis peut donc être corrigé après la fin des travaux / la facture finale si une modification est nécessaire.
- Le formulaire se rouvre prérempli : objet, lignes, point de main-d’œuvre, cases TVA/IR, conditions.
- **« Enregistrer les modifications »** :
  - conserve le **numéro** et le **statut** du devis (un devis accepté reste accepté) ;
  - met à jour les lignes, la main-d’œuvre et les taxes ;
  - met à jour le **bon de commande lié** (lignes, désignation, HT/TVA/IR/TTC) ;
  - met à jour la **proforma** ou la **facture finale** liée, **même déjà payée ou partiellement payée** : lignes, main-d’œuvre, taxes et total sont repris, puis le solde est recalculé ;
  - **si le nouveau total dépasse le montant déjà payé** : la facture finale repasse `EN_ATTENTE` et le complément à encaisser est affiché ; **s’il baisse sous le montant payé** : la facture reste `PAYEE` et un **trop-perçu** est signalé dans la fiche devis. Le montant payé n’est jamais effacé.
- Annuler restaure les valeurs enregistrées sans écriture en base.
- Un devis accepté affiche un bandeau : « Devis accepté : vous pouvez encore le corriger… ». Si la facture finale est déjà payée/partielle, un bandeau ambre prévient que le solde sera recalculé, mais le bouton Modifier reste disponible.

### 1.2 Plus de colonne « Heures »

- La colonne **Heures** a disparu du formulaire de devis, de la lecture, des PDF et du schéma de base (`DevisLigne.heures` supprimée par migration).
- Les lignes régulières sont : **Pièce, Fourniture, Service** — type, désignation, référence, quantité, prix unitaire, total.
- Les anciennes lignes `MAIN_OEUVRE` d’un devis existant (y compris avec heures/quantité) sont **regroupées dans le montant forfaitaire** de main-d’œuvre à la réouverture de l’édition ; la colonne heures n’est plus stockée.

### 1.3 Une ligne de main-d’œuvre en bas, au prix unique

- Nouvelle ligne de pied de tableau **« Main-d’œuvre — Prix forfaitaire, sans heures »**.
- Un **seul champ** : le **prix** en FCFA. Pas de quantité, pas de taux horaire, pas de calcul d’heures.
- Elle est enregistrée comme une ligne `DevisLigne` de type `MAIN_OEUVRE`, `quantite = 1`, `unite = "FORFAIT"`, `prixUnitaire = montant`, `montant = montant`.
- Avant enregistrement : le total HT additionne les lignes régulières et ce montant.
- Sur le PDF du devis, de la proforma et de la facture : ligne de pied **« Main-d’œuvre »** avec **uniquement le montant** (Réf., Qté, P.U. à « — »).
- Elle peut être laissée vide (aucune ligne MO) ou être le seul montant du devis.

### 1.4 TVA 19,25 % et IR 5,5 % : deux cases à cocher

Dans le formulaire de devis, bloc **« Taxes optionnelles — au choix du contrôleur »** :

| Case | Taux | Si cochée | Si décochée |
|---|---|---|---|
| **TVA** | **19,25 %** | `TVA = arrondi(HT × 19,25 / 100)`, ligne TVA dans le devis, la proforma et la facture | Aucune TVA calculée ni imprimée |
| **IR** | **5,5 %** | `IR = arrondi(HT × 5,5 / 100)`, ligne IR dans le devis, la proforma et la facture | Aucun IR calculé ni imprimé |

- **Base de calcul** : le **total HT**, c’est-à-dire **lignes régulières + main-d’œuvre au forfait**.
- **Total TTC / net à payer** : `HT + TVA + IR`. Les deux taxes sont **ajoutées** au total lorsqu’elles sont cochées (choix retenu pour « certaines entreprises paient ces deux taxes, d’autres particuliers non »).
- Arrondi au franc, taxe par taxe.
- Valeurs par défaut :
  - devis existant : actif si le taux ou le montant enregistré est > 0 ;
  - nouveau devis : actifs si le client a un profil `TVA_IR` (ex. FNE) ou des taux renseignés ; sinon **décochés** ;
  - BC : repris du BC existant, sinon du devis, sinon du profil client.
- **Ce qui n’apparaît pas** : une taxe décochée n’apparaît ni dans le récapitulatif du formulaire, ni dans la lecture du devis, ni dans le PDF, ni dans le BC, la proforma ou la facture. Les lignes TVA/IR sont conditionnelles (`> 0`).
- La TVA et l’IR sont aussi activables dans le **bon de commande** (mêmes cases, mêmes taux), pour que le BC — document de validation client — porte exactement la même fiscalité que le devis.
- L’ancien champ libre **« TVA (FCFA) »** du BC est supprimé : plus de montant de TVA saisi à la main.
- `libelleRetenue` = **IR** ; `tvaPourcent` = 19,25 ou 0 ; `retenuePourcent` = 5,5 ou 0.

> **Point d’interprétation :** l’IR est ici **ajouté** au total (comme la TVA) à la demande « certaines entreprises paient ces deux taxes ». Les anciennes formules de retenue (IR déduit ou AIR) ne s’appliquent plus au nouveau circuit devis/BC/proforma/facture ; `calculerFacture` reste utilisé par les anciens documents hors processus. Si l’IR doit au contraire être retenu du net à payer, il suffit de modifier `calculerTotauxAjoutes` et l’affichage PDF (voir §7).

---

## 2. Propagation dans le circuit

```
Devis (modifiable) ⇄ BC (modifiable tant que non payé)
        ↓
Proforma (suit le devis/BC)
        ↓
Travaux + picklist validé
        ↓
Facture finale : pièces du picklist + main-d’œuvre au forfait du devis + taxes du devis
```

- **Devis → BC** : lignes, main-d’œuvre, HT, TVA, IR, TTC mis à jour.
- **Devis → proforma / facture en attente** : lignes, montants, taux TVA/IR, libellé, échéance mis à jour ; le numéro de proforma / facture est conservé.
- **BC → devis / proforma / facture en attente** : même propagation.
- **Proforma** : copie les lignes, la main-d’œuvre, les taux et les montants du devis.
- **Facture finale** :
  - les **pièces** restent issues du **picklist validé** (SIGNE ou DELIVRE), conformément au circuit documentaire ;
  - la **main-d’œuvre** facturée est le **forfait validé du devis** (une ligne « Main-d’œuvre — forfait validé au devis »). À défaut de forfait (ancien dossier), les montants de main-d’œuvre des picklists sont utilisés ;
  - la TVA et l’IR sont recalculés sur le total HT facturé, avec les taux du devis.
- **Correction après paiement** (demande du 26/12/2026) : le devis et le BC restent modifiables après la facture finale, y compris payée. La facture finale suit (lignes, main-d’œuvre, taxes, total) ; `montantPaye` est conservé ; `montantRestant = max(0, nouveau total − montantPaye)` ; statut : `PROFORMA` reste proforma, sinon `PAYEE` si `montantPaye > 0` et restant = 0, sinon `EN_ATTENTE`. La fiche devis affiche le **complément à encaisser** ou le **trop-perçu**.
- La **proforma** suit toujours le devis/BC, sans verrou.

### Main-d’œuvre de la facture finale

L’ancien circuit recalculait la main-d’œuvre à partir des heures des picklists (`heuresMainOeuvre × tauxHoraire`). Désormais, si le devis contient un forfait de main-d’œuvre (ligne `MAIN_OEUVRE`), c’est ce **prix convenu avec le client** qui est facturé, en une seule ligne. Les heures restent gérées dans les picklists (temps passé par mécanicien) mais ne déterminent plus le prix du devis ni celui de la facture finale.

---

## 3. Calculs et stockage

### Formule

```
baseHT = Σ lignes régulières + main-d’œuvre forfaitaire
tva    = TVA cochée ? arrondi(baseHT × 19,25 / 100) : 0
ir     = IR coché  ? arrondi(baseHT × 5,5 / 100)  : 0
TTC    = baseHT + tva + ir
netAPayer = TTC
```

Helper unique (client + serveur + PDF) : `src/lib/utils/devis-calcul.ts` — `TAUX_TVA_DEVIS = 19.25`, `TAUX_IR_DEVIS = 5.5`, `calculerTotauxAjoutes`, `taxesActivesDepuisDevis`.

### Base de données

- Migration `prisma/migrations/20261226000000_devis_sans_heures_taxes_ir/migration.sql` :
  - `ALTER TABLE "DevisLigne" DROP COLUMN IF EXISTS "heures";`
  - `ALTER TABLE "BonCommande" ADD COLUMN IF NOT EXISTS "montantIR" INTEGER NOT NULL DEFAULT 0;`
- `Devis` : aucun nouveau champ — `tvaPourcent`, `retenuePourcent`, `libelleRetenue`, `montantTVA`, `montantRetenue`, `montantTTC`, `netAPayer` existaient déjà et portent la nouvelle sémantique additive.
- `Facture` : aucun nouveau champ — `tvaPourcent` / `retenuePourcent` / `libelleRetenue` portent les taux du devis.
- `BonCommande` : `montantIR` ajouté (0 par défaut) ; `montantTVA` et `montantTTC` portent les montants cohérents.
- **Normalisation des données** : la migration reclasse aussi en `MAIN_OEUVRE` les anciennes lignes libellées « MAIN D’OEUVRE » saisies en type `PIECE` (une seule ligne existante, sur `DEV-2026-006`, montant 0 FCFA) : `quantité 1`, `unité FORFAIT`, `prixUnitaire = montant`. Aucun montant modifié.
- La migration a été **appliquée directement** sur la base (comme `BonCommande.lignes`), `prisma migrate deploy` butant toujours sur la dérive historique `importeBase`. `prisma generate` et le build passent ; la colonne `montantIR` et la suppression de `heures` ont été vérifiées en base.

---

## 4. UI — repères

- Carte **Fiche 04 · Devis client** : bouton **PDF** et **Modifier le devis** ; lecture complète : lignes régulières, ligne de pied **Main-d’œuvre**, totaux avec TVA/IR uniquement si actifs, conditions, bouton **Marquer le devis comme accepté** si brouillon.
- Formulaire : tableau sans colonne Heures ; pied de tableau avec champ **Prix de la main-d’œuvre** ; récapitulatif HT → TVA ? → IR ? → TTC ; deux cartes à cocher ; conditions ; **Annuler** / **Enregistrer les modifications**.
- Carte **Fiche 05 · Bon de commande** : même logique de main-d’œuvre au pied du tableau et de cases TVA/IR ; récapitulatif conditionnel ; lecture avec totaux, ligne MO et taxes.
- Sur mobile, le tableau défile horizontalement dans son cadre (pas de débordement de page).

Captures : `docs/devis/apercus/`
- `devis-flex-1-formulaire.png` — devis en cours, 2 lignes + MO 12 000, TVA et IR cochés (colonnes ajustées, désignations lisibles).
- `devis-flex-10-lecture.png` — lecture : lignes, ligne de pied MO, totaux avec TVA et IR, Modifier le devis.
- `devis-flex-1-lu.png` — lecture après enregistrement (HT 67 000, TVA 12 898, IR 3 685, TTC 83 583).
- `devis-flex-2-edition.png` — réouverture en édition, TVA décochée, MO 15 000.
- `devis-flex-4-bc-formulaire.png` — BC prérempli depuis le devis (MO + TVA + IR).
- `devis-flex-5-bc-lu.png` — BC validé, totaux et ligne MO.
- `devis-flex-6-devis-apres-proforma.png` — devis rouvert après proforma, TVA retirée, MO 18 000.
- `devis-flex-9-facture-avec-pieces.png` — facture finale avec pièces du picklist et forfait MO.
- `prod-devis-form.png`, `prod-devis-lu.png` — production : formulaire et lecture d’un devis créé avec TVA + IR.
- `prod-devis-poste.png`, `prod-devis-edition.png`, `prod-devis-poste-apres.png` — production : devis accepté rouvert, TVA ajoutée, MO passée à 17 000, proforma et BC synchronisés à 89 820 FCFA.
- `poste-paiement-1-lecture.png` — devis accepté, facture finale déjà payée : le devis reste modifiable, mention du recalcul du solde.
- `poste-paiement-2-edition.png` — édition après paiement : bandeau ambre d’avertissement, ligne MO, taxes.
- `poste-paiement-3-complement.png` — après correction à la hausse : facture repassée en attente, « Complément à encaisser : 10 550 FCFA ».
- `poste-paiement-4-trop-percu.png` — après correction à la baisse : facture `PAYEE`, « Trop-perçu de 5 275 FCFA ».

---

## 5. Vérifications exécutées (dev, 26/12/2026)

### Devis — création, modification, acceptation (phase A)

| Étape | Résultat |
|---|---|
| Devis 2 lignes (25 000 + 2 × 15 000) + MO 12 000, TVA + IR cochés | HT 67 000 ; TVA **12 898** ; IR **3 685** ; TTC **83 583** ; 2 lignes `PIECE` + 1 ligne `MAIN_OEUVRE` (qté 1, PU 12 000) ; aucun champ heures ; PDF 200 |
| Modification : PU ligne 1 → 30 000, MO → 15 000, TVA décochée | même devis, même numéro, **BROUILLON** ; HT 75 000 ; TVA 0 ; IR 4 125 ; TTC **79 125** ; PDF 200 sans TVA |
| Acceptation puis modification du devis accepté : MO → 16 000 | statut **ACCEPTE conservé** ; HT 76 000 ; TVA 0 ; IR 4 180 ; TTC 80 180 |

### Devis accepté → BC → proforma → modification après proforma (phase B)

| Étape | Résultat |
|---|---|
| Devis accepté (2 pièces 60 000 + MO 16 000, TVA + IR) | HT 76 000 ; TVA 14 630 ; IR 4 180 ; TTC 94 810 |
| Modifier le devis accepté → MO 17 000 | statut ACCEPTE ; HT 77 000 ; TVA **14 823** ; IR **4 235** ; TTC **96 058** ; même id |
| BC prérempli depuis le devis (2 lignes + MO 17 000, 2 cases cochées) → enregistré | `BC-2026-985` ; HT 77 000 ; TVA 14 823 ; IR 4 235 ; TTC 96 058 ; 3 lignes ; OR → PROFORMA ; PDF BC 200 |
| Proforma | `FAC-2026-012` ; pièces 60 000 ; MO 17 000 ; total 96 058 ; TVA 19,25 % / IR 5,5 % ; 3 lignes ; PDF 200 |
| **Modifier le devis après proforma** : TVA retirée, MO → 18 000 | devis, **BC et proforma suivent** : HT 78 000 ; TVA 0 ; IR 4 290 ; TTC **82 290** ; le numéro de proforma est conservé ; PDF proforma et BC 200 ; lignes TVA absentes, IR « (5,5 %) » |
| Facture finale (picklist `SIGNE` avec 2 pièces 60 000) | pièces 60 000 + MO forfait 18 000 ; HT 78 000 ; IR 4 290 ; TVA 0 ; total **82 290** ; PDF 200 ; ligne MO « Main-d’œuvre — forfait validé au devis » |

### Facture finale avec pièces et MO (phase C)

- Picklist `SIGNE` : 2 pièces = 60 000 ; devis : MO 18 000, IR 5,5 %, TVA 0.
- Facture finale : `FAC-2026-012`, `EN_ATTENTE`, pièces 60 000, MO 18 000, total **82 290**, restant 82 290 ; 3 lignes.
- PDF : `MONTANT HT 78 000`, `IR (5,5 %) 4 290`, `MONTANT TTC 82 290`, `NET À PAYER 82 290`, ligne MO seule, aucune TVA.

### Correction après paiement (phase D/F, 26/12/2026)

- Facture finale `EN_ATTENTE` avec `montantPaye = 0` : **Modifier le devis visible** ; modification (MO 18 000 → 20 000, TVA ajoutée) → devis HT 80 000, TVA 15 400, IR 4 400, TTC **99 800** ; facture EN_ATTENTE suit : pièces 60 000, MO 20 000, total 99 800, TVA 19,25 %, IR 5,5 %, restant 99 800.
- **Devis déjà payé** (facture `PAYEE`, payé 42 200, total 42 200 ; 1 pièce 30 000 + MO 10 000 + IR 5,5 %) : **Modifier le devis** reste visible, bandeau ambre « La facture finale est déjà payée… ». MO portée à 20 000 → devis HT 50 000, IR 2 750, TTC **52 750** ; BC synchronisé ; facture : `EN_ATTENTE`, total 52 750, payé 42 200, restant **10 550** ; la fiche affiche « Complément à encaisser : 10 550 FCFA ».
- Deuxième correction : MO ramenée à 5 000 → total **36 925** (payé 42 200) ; facture : `PAYEE`, total 36 925, restant 0 ; la fiche affiche « **Trop-perçu de 5 275 FCFA** ». Le bouton Modifier reste disponible.
- Modification du **BC** après paiement : PU pièce 30 000 → 31 000 (MO 5 000) → devis et BC HT 36 000, IR 1 980, TTC **37 980** ; facture `PAYEE`, total 37 980, payé 42 200, restant 0 ; PDF facture 200 avec `MONTANT HT 36 000`, `IR (5,5 %) 1 980`, `MONTANT TTC 37 980`.
- Vérification UI après rechargement : bandeaux « facture finale payée / partiellement payée — le devis reste modifiable », complément et trop-perçu visibles, 0 erreur console.

### Modification du BC après proforma (phase E)

- Devis accepté 2 pièces (30 000 + 30 000) + MO 10 000, IR 5,5 %, TVA 0 → facture proforma 42 200.
- Modifier le BC : PU pièce 1 → 40 000, TVA cochée → devis, BC et proforma : HT 50 000, TVA **9 625**, IR **2 750**, TTC **62 375** ; facture proforma 62 375 avec TVA 19,25 %, MO 10 000.

### Contrôles transverses

- PDF : `pypdf` — devis avec TVA/IR : `TVA (19,25 %) 12 898`, `IR (5,5 %) 3 685`, `MONTANT TTC 83 583` ; après retrait TVA : aucune occurrence de TVA, `IR (5,5 %)` présent ; BC idem ; facture finale avec pièces : `IR (5,5 %) 4 290`, aucune TVA.
- Aucune occurrence de « Heures » dans les PDF devis/proforma/facture.
- `npx tsc --noEmit` : OK. ESLint : seuls les `any` préexistants et un import inutilisé préexistant.
- Build production : `npm run build` (à reporter au journal de déploiement).
- Données de test supprimées : aucun OR-2026-98x, aucun client `TEST DEVIS FLEX*` ; compteurs de base revenus à l’état initial (hors données préexistantes).

---

## 6. Fichiers touchés

| Fichier | Rôle |
|---|---|
| `prisma/schema.prisma` | `DevisLigne.heures` retirée ; `BonCommande.montantIR` ajouté |
| `prisma/migrations/20261226000000_devis_sans_heures_taxes_ir/migration.sql` | migration additive / retrait heures |
| `src/lib/utils/devis-calcul.ts` | taux 19,25 % / 5,5 %, calculs additifs, helpers d’activation |
| `src/lib/actions/processus.ts` | devis/BC modifiables + synchronisation BC/proforma/facture (y compris payée) ; BC MO + TVA/IR ; facture finale MO forfait + taxes ; recalcul du solde |
| `src/components/processus/dossier-etapes.tsx` | formulaire devis sans heures, pied MO, cases TVA/IR, lecture, boutons Modifier/Annuler, BC aligné |
| `src/lib/pdf/cps/document-commercial.tsx` | ligne MO au pied, IR positif si taxes ajoutées, TVA/IR conditionnels, pourcentages à virgule |
| `src/lib/pdf/cps/devis.tsx` | séparation lignes régulières / forfait MO, `taxesAjoutees` |
| `src/lib/pdf/cps/facture.tsx` | calcul additif sur les lignes de la facture, MO agrégée, `taxesAjoutees` |
| `src/lib/pdf/cps/bon-commande.tsx` | ligne MO au pied, TVA/IR conditionnels, `montantIR` |
| `docs/MODELE-DEVIS-FACTURE.md` | modèle PDF mis à jour |
| `docs/DESIGN-POSTES.md` | fiche 04/05 et preuves |

---

## 7. Limites et arbitrages à connaître

- **IR ajouté, pas retenu** : choix explicite (entreprises paient TVA + IR). Si le contrôleur doit au contraire **déduire** l’IR du net à payer, inverser le signe dans `calculerTotauxAjoutes` + le bloc IR de `document-commercial.tsx` ; les champs en base restent compatibles.
- **Taux fixes** : 19,25 % et 5,5 % ne sont pas modifiables au clavier ; ce sont les taux demandés. Les taux stockés restent `19.25` / `5.5` ou `0`.
- **Main-d’œuvre unique** : un seul montant forfaitaire par devis (pas de multiples lignes MO) ; les anciennes lignes MO multiples sont additionnées à la réouverture.
- **Facture finale** : les pièces restent celles du picklist validé ; si le devis a été modifié sans que le picklist le soit, les pièces facturées restent les pièces réellement posées ; la main-d’œuvre suit le forfait du devis et les taxes suivent le devis.
- **Correction après paiement** : autorisée à la demande du contrôleur. La facture finale est mise à jour et son solde recalculé ; les paiements existants restent attachés. Un **trop-perçu** est affiché mais aucune note d’avoir n’est générée automatiquement. Si le nouveau total dépasse le montant payé, la facture repasse `EN_ATTENTE` pour le complément.
- Une facture `EN_ATTENTE` dont le montant payé couvre déjà le total (cas hérité) est affichée comme **payée** et reste corrigeable comme toute facture payée.
- **Anciens documents** : les devis/factures historiques sans taxes restent lisibles ; `calculerFacture` et les formules par client restent utilisés par les anciens documents hors processus. Les nouveaux devis ne lisent plus les formules de retenue du client (sauf pour préremplir les cases TVA/IR d’un profil `TVA_IR`).
- **`heures` des picklists** : conservées pour le temps passé et la fiche d’intervention ; elles ne sont plus reportées dans les devis.
- Le champ `DevisLigne.heures` n’existe plus en base ; sa suppression est irréversible (sauvegarde base non faite localement). Les devis existants avaient des heures nulles sauf une ligne MO à 0 FCFA.

---

## 8. Mise en production

- `npx tsc --noEmit` : OK ; `npm run build` : OK (Next 16, Turbopack).
- Commit **`a23734f`** (`feat(devis): devis modifiable, main-d'oeuvre forfaitaire et taxes optionnelles`), poussé sur `main`.
- Déploiement Vercel production **`garage-cpsmaroua-9jsuj6w5j`** : **Ready**, alias `https://garage-cpsmaroua.vercel.app`.
- Vérification production (26/12/2026) :
  - Création d’un devis via l’interface contrôleur : 2 lignes (25 000 + 2 × 15 000) + MO 12 000, TVA + IR cochés → `DEV-2026-007` : HT 67 000, TVA **12 898**, IR **3 685**, TTC **83 583** ; PDF 200 (`TVA (19,25 %)`, `IR (5,5 %)`, aucune mention « Heures », ligne MO au pied).
  - Modification brouillon (MO 15 000, TVA retirée) → HT 70 000, TVA 0, IR 3 850, TTC 73 850 ; acceptation ; modification du devis accepté (MO 16 000) → statut **ACCEPTE** conservé, HT 71 000, IR 3 905, TTC 74 905.
  - BC prérempli depuis le devis (2 lignes, MO 16 000, IR seul) → `BC-2026-968` : HT 71 000, TVA 0, IR 3 905, TTC 74 905 ; OR → PROFORMA ; proforma `FAC-2026-012` : pièces 55 000, MO 16 000, total 74 905.
  - Second dossier de contrôle : devis accepté (`DEV-2026-967`, 55 000 + MO 16 000, IR 5,5 %) → proforma existante ; modification du devis (MO 17 000 + TVA cochée) → **devis, BC et proforma synchronisés** : HT 72 000, TVA **13 860**, IR **3 960**, TTC **89 820** ; PDF proforma et BC 200 ; textes `pypdf` : `TVA (19,25 %) 13 860`, `IR (5,5 %) 3 960`, `MONTANT TTC 89 820`, ligne MO au pied ; numéro de proforma conservé.
  - Nettoyage : aucun OR-2026-967/968/98x, aucun client `TEST DEVIS PROD*` restant ; compteurs base revenus à l’état initial (OR 16, clients 66, devis 6, BC 9, factures 7, picklists 7).
- Remarque : un premier script E2E production s’est arrêté sur une course de navigation du test (après génération de proforma), sans erreur applicative ; le scénario a été rejoué avec succès sur un dossier de contrôle dédié, puis nettoyé.
- **Contrôle final du 26/12/2026** (commit `a087a5b`, déploiement `garage-cpsmaroua-ghi9cjbtx`) : tour complet du site public, des rôles, des pages internes et des **29 PDF existants** (tous 200 et lisibles) ; deux anomalies héritées corrigées (facture soldée affichée « payée », ancienne ligne MAIN D’OEUVRE reclassée). Détail : [`QA-FINALE-2026-12-26.md`](QA-FINALE-2026-12-26.md).
- **Avenant « modification après paiement »** (demande du 26/12 soir, commit **`1bb0866`**, déploiement **`garage-cpsmaroua-jj62lodx1`**) : le verrou après paiement est levé ; devis et BC restent modifiables même payés ; facture finale mise à jour, solde recalculé (complément `EN_ATTENTE` ou trop-perçu). Local et production testés : devis payé 42 200 → TTC 52 750 → facture EN_ATTENTE, restant 10 550 ; puis TTC 36 925 → PAYEE, trop-perçu 5 275 ; BC modifié après paiement → 37 980. `OR-2026-011` existant de nouveau modifiable. Captures `poste-paiement-*` et `prod-poste-paiement-*`.
