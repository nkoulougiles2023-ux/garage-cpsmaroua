# Analyse clients, véhicules et prestations — archive BASE

**GARAGES CPS MAROUA — Centre Polytechnique du Sahel (Sarl)**  
Rapport analytique — 19 décembre 2026  
Périmètre : archive BASE (536 documents)  
Sources : `tools/base_data/invoices_final.json`, `tools/base_data/raw.json` (textes + XML), `tools/base_data/invoices_selected.json`  
Reproductibilité : `python -X utf8 tools/base_analyse_clients.py` puis `python -X utf8 tools/base_build_rapport.py`  
Fichiers de données : [`DONNEES-STRUCTUREES.md`](DONNEES-STRUCTUREES.md), [`client_profiles.json`](../../tools/base_data/client_profiles.json), [`analysis_summary.json`](../../tools/base_data/analysis_summary.json)

> **Nature du document.** Analyse de données uniquement : aucun fichier de `src/`, `prisma/` ou de la base n'a été modifié, aucune donnée n'a été inventée. Les valeurs absentes sont écrites « à confirmer ». Le total brut du fichier est présenté avec ses retraitements documentés ; les chiffres d'assiette retraitée sont des estimations à valider par le gérant.

---

## 0. Lecture immédiate

| Indicateur | Valeur observée |
|---|---:|
| Documents sources | 536 (342 factures, 189 BL, 3 devis, 1 proforma, 1 rapport d'expertise) |
| Factures/proformas uniques analysés | **267** |
| Clients canoniques | **54** (79 libellés bruts ; 24 récurrents, 30 mono-facture) |
| Immatriculations | **124 valeurs brutes** → 115 normalisées ; 34 factures sans immat |
| Période (date de référence = `dates[0]`) | 2024-04-19 → 2026-12-11 ; 251/267 factures datées |
| **Total brut du fichier (Σ `amount`)** | **80 762 177 FCFA** |
| Proformas | 131 factures · 42 115 200 FCFA · 52,15 % du CA |
| Factures non proforma | 136 factures · 38 646 977 FCFA |
| Panier moyen / médian | 302 480 / 161 353 FCFA |
| Min / max | 4 000 / 2 996 000 FCFA |
| Quartiles | P25 91 170 · P75 325 000 · P90 654 337 · P95 1 159 950 FCFA |
| Concentration du CA | top 1 : 19,85 % · top 3 : 45,14 % · top 5 : 61,39 % · top 10 : 78,43 % · top 15 : 86,65 % |
| Total corrigé (erreur OLAM certaine) | **76 737 377 FCFA** (267 lignes) |
| Assiette prudente estimée (corrigé − 6 doublons résiduels) | **74 400 521 FCFA** (261 lignes) |
| Lignes d'articles / désignations | 1 429 lignes · 66 390 086 FCFA · 322 désignations normalisées |
| Paiement renseigné (XML) | 126/267 factures · « Virement bancaire/Orange money/Cash » · délai « 1 mois » |

**À lire avant d'utiliser le total de 80 762 177 FCFA :**

1. **Erreur de double comptage certaine sur 3 copies OLAM/OIM** : `HIST-FAC-0001`, `0047`, `0266` sont la même facture OLAM 0040/CPS/2023 (713 300 FCFA) extraite avec les lignes `TOTAL PIECE` et `TOTAL GENERAL` ajoutées aux articles. Montant retenu : **2 054 900 FCFA au lieu de 713 300** → surcoût **4 024 800 FCFA**. Total corrigé : **76 737 377 FCFA**.
2. **Six lignes de doublons résiduels quasi certains** (2 336 856 FCFA) subsistent après le dédoublonnage automatique : 4 paires + 2 copies OLAM. Les retirer donne une assiette prudente de **74 400 521 FCFA sur 261 lignes** — estimation à faire valider, car 4 autres paires sont probablement des couples proforma/facture légitimes.
3. **Le champ `amount` n'est pas homogène** : 200 montants = somme des lignes + main-d'œuvre, 62 = total imprimé (net à payer, TTC, HT), 5 ne sont adossés à aucun calcul. 7 montants (1 639 273 FCFA) ne figurent pas dans le texte compact mais sont confirmés par le XML ou contredits par un autre total du même document : **à vérifier au cas par cas**.
4. **Écarts avec le brief** : le brief annonce 58 clients et 376 → 267 factures ; les artefacts en contiennent **54 clients** et **361 candidats → 267** (94 doublons). Aucune trace de 58 ni de 376 n'a été retrouvée ; voir §1.2.
5. **`isProforma` est imparfait** : 131 `true` / 136 `false`, mais seules 3 factures `true` ont « PROFORMA » dans le chemin et 4 `false` en ont un. Le drapeau est déclenché par le XML (souvent un document regroupant proforma + facture) : 131 surestime probablement le nombre réel de proformas.

---

## 1. Périmètre, sources et méthode

### 1.1 Ce que contient l'archive

| Type de document | Nombre | Utilisation dans ce rapport |
|---|---:|---|
| Factures (dossier `FACTURE`) | 342 | Base des 361 candidats, puis des 267 factures uniques |
| Bons de livraison | 189 | Non comptés comme factures ; 144 factures ont un BL (`hasBL`), 139 ont des `blItems` (767 lignes) |
| Devis | 3 | Non intégrés ; seuls 3 devis sont présents dans le corpus |
| Proforma (dossier `PROFORMA`) | 1 | Non compté isolément ; le fichier est rattaché à UNHCR |
| Rapport d'expertise | 1 | Analysé qualitativement (§7.8) |
| **Total** | **536** | Dont 1 document en erreur d'extraction (`FACTURE\FACT PARTICULIERS\WHO RFP GARAGES -Septembre 2026-FR.docx`) |

Le corpus contient aussi des pièces non factuelles : 2 offres techniques OMS (`offre technique CPS.docx`, `offre technique CPS 2.docx`), 1 liste du personnel, 1 `FINANCIER.docx` (catalogue de pièces et niveaux A/B/C), 1 rapport d'entretien, 1 `doc.docx` de suivi. Ils sont utilisés pour la partie « informations manquantes ».

### 1.2 Chaîne de traitement et réconciliation avec le brief

| Étape | Volume | Commentaire |
|---|---:|---|
| Documents extraits (`raw.json`) | 536 | 342 + 189 + 3 + 1 + 1 |
| Factures candidates (`invoices_selected.json`) | 361 | Factures + BL factuels retenus après filtrage ; **le brief indique 376 : non retrouvé** |
| Doublons fusionnés | 94 | 68 factures avaient > 1 source (45 × 2, 20 × 3, 3 × 4 sources) ; 361 − 94 = 267 |
| **Factures uniques (`invoices_final.json`)** | **267** | 131 proformas + 136 non-proformas |
| **Clients canoniques** | **54** | 79 libellés bruts ; 57 dans `invoices_canon.json` (281 lignes, version intermédiaire) ; **58 annoncé dans le brief : non retrouvé** |
| Immatriculations | 124 brutes → 115 normalisées | 34 factures sans immatriculation brute ; 40 après nettoyage |
| Profils clients (`client_profiles.json`) | 54 | 1 enregistrement par client canonique |

**Écarts à confirmer :** le décompte de 58 clients et le volume 376→267 ne sont produits par aucun des fichiers remis (`invoices_selected.json` = 361, `invoices_canon.json` = 281, `invoices_final.json` = 267). Ils proviennent vraisemblablement d'une version antérieure du pipeline. Ce rapport retient **54 clients** et **361 → 267**, valeurs vérifiables dans les fichiers actuels. Les écarts de 4 clients et 15 documents doivent être tranchés par le commanditaire avant diffusion.

### 1.3 Définitions et conventions

- **Facture unique** : une ligne de `invoices_final.json` (`archiveId` de `HIST-FAC-0001` à `HIST-FAC-0267`). Les proformas y sont inclus, conformément au brief ; ils sont signalés par `isProforma`.
- **Total brut** : somme du champ `amount` tel que livré. **CA corrigé** : après correction OLAM/OIM (3 lignes). **CA retenu estimé** : après retrait de 6 doublons résiduels. Aucune autre correction n'est appliquée au chiffre de référence.
- **Date de référence** : `dates[0]`, la première date extraite. 118 factures portent plusieurs dates distinctes et 43 ont une date plus ancienne dans `dates[]` (voir §7.3).
- **Désignation normalisée** : regroupement lexical (majuscules, sans accents, sans références) ; 519 libellés bruts → 322 désignations. Les variantes restent tracées dans le CSV.
- **Famille** : 11 familles par mots-clés (tableau §6.2). La main-d'œuvre et les lignes `TOTAL` sont exclues du catalogue et des familles.
- **Type de client** : typologie *probable* déduite du nom ou de l'acronyme, avec niveau de confiance ; ce n'est pas une donnée légale.
- **Prix unitaire** : `pu` déclaré (prix avant remise) ; à défaut `total / quantité`. Lorsque la quantité est absente ou 0, le prix n'est pas calculé.

### 1.4 Limites de l'extraction

1. **Le champ `text` de `raw.json` est tronqué** : il ne contient ni le pied de page CPS, ni le bloc « INFORMATION SUR LES SERVICES RENDUS », ni le bloc client NUI/RCCM/BP. Ces informations sont dans `xml` ; elles ont été relues pour ce rapport (paiement, coordonnées, N° de fiche, dates d'entrée/sortie, heures). L'extraction structurée ne les exploitait pas.
2. **Documents multi-versions** : certains fichiers regroupent proforma et facture, ou deux versions d'une même facture (ex. `FACT 022` contient une version UNHCR à IR 2,2 % et une version CFAO à AIR 5,5 %). Les champs `client`, `numero`, `amount` peuvent provenir de versions différentes.
3. **Montants et fiscalité hétérogènes** : `amount` mélange HT, TTC et net à payer ; les champs `montantAIR` et `netAPayer` sont 14 fois corrompus par concaténation de nombres.
4. **Aucune donnée de règlement** (date de paiement, référence, reste dû) : impossible de calculer un encours ou un délai réel. Seules les conditions annoncées (mode + délai) figurent dans le XML de 126 factures.
5. **Pas d'âge des véhicules** ni de date de mise en circulation structurée ; kilométrages partiellement corrompus.

---

## 2. Vue d'ensemble

### 2.1 Distribution des montants

| Tranche de montant (FCFA) | Nb factures | Part des factures | CA brut | Part du CA |
|---|---:|---:|---:|---:|
| 0 – 50 000 | 23 | 8,6 % | 569 097 | 0,7 % |
| 50 000 – 100 000 | 52 | 19,5 % | 3 887 662 | 4,8 % |
| 100 000 – 250 000 | 99 | 37,1 % | 15 307 707 | 19,0 % |
| 250 000 – 500 000 | 54 | 20,2 % | 19 192 034 | 23,8 % |
| 500 000 – 1 000 000 | 23 | 8,6 % | 16 034 393 | 19,9 % |
| 1 000 000 – 2 000 000 | 11 | 4,1 % | 14 225 584 | 17,6 % |
| ≥ 2 000 000 | 5 | 1,9 % | 11 545 700 | 14,3 % |

La distribution est très asymétrique : **75 factures sous 100 000 FCFA (28,1 % des lignes)** mais seulement **5,5 % du CA** ; à l'inverse, 16 factures ≥ 1 000 000 FCFA portent **31,9 % du CA**.

### 2.2 Concentration

| Périmètre | Part du CA brut |
|---|---:|
| Top 1 client | 19,85 % |
| Top 3 | 45,14 % |
| Top 5 | 61,39 % |
| Top 10 | 78,43 % |
| Top 15 | 86,65 % |
| Top 20 | 91,57 % |

**24 clients** ont ≥ 2 factures ; **30** n'en ont qu'une (soit 9 174 072 FCFA, 11,4 % du CA). 9 clients ont ≥ 5 factures. Le top 15 concentre 86,65 % du CA : la priorisation commerciale et la qualité des données doivent se concentrer sur ces comptes, sans négliger les 30 mono-factures qui pèsent 11,4 %.

### 2.3 Évolution mensuelle

| Mois (`dates[0]`) | Nb factures | CA brut (FCFA) |
|---|---:|---:|
| 2024-04 | 1 | 2 054 900 |
| 2025-04 | 1 | 79 369 |
| 2025-05 | 1 | 148 365 |
| 2025-12 | 1 | 132 000 |
| 2026-02 | 4 | 1 915 299 |
| 2026-03 | 1 | 161 353 |
| 2026-04 | 1 | 953 000 |
| 2026-05 | 51 | 17 384 768 |
| 2026-06 | 39 | 10 379 884 |
| 2026-07 | 43 | 10 093 829 |
| 2026-08 | 13 | 2 552 651 |
| 2026-09 | 33 | 7 950 907 |
| 2026-10 | 26 | 8 437 240 |
| 2026-11 | 30 | 9 368 210 |
| 2026-12 | 6 | 961 694 |

Lecture : l'archive est essentiellement **février–décembre 2026** (247 factures datées de 2026) ; 4 factures seulement sont antérieures (2024-04-19 OLAM ; 2025-04-01 OLAM ; 2025-05-14 AFCOOT ; 2025-12-09 OLAM). Le pic est **mai 2026** (51 factures, 17,38 M FCFA), suivi de juin (39 ; 10,38 M) et juillet (43 ; 10,09 M). Août marque un creux (13 ; 2,55 M), puis reprise en septembre (33 ; 7,95 M) et novembre (30 ; 9,37 M). Les 16 factures sans date ne sont pas dans ce tableau.

### 2.4 Proformas vs factures

- **131 proformas** (49,1 % des lignes) pour **42 115 200 FCFA** (52,15 % du CA brut).
- **136 factures non-proforma** pour **38 646 977 FCFA**.
- Le top 10 des émetteurs de proformas : CFAO MOBILITY CAMEROON (28/54) ; UNHCR (27/50) ; ACTION CONTRE LA FAIM (15/28) ; OLAM CAMEROUN SA (9/15) ; FEICOM (6/12) ; ACMS (6/8) ; OIM (5/11) ; PNUD (4/4) ; OCHA (3/4) ; SOLIDARITES INTERNATIONAL (3/9).
- Interprétation prudente : le drapeau `isProforma` est déclenché par la présence du mot `PROFORMA` dans le XML, y compris quand le document contient **à la fois** une proforma et une facture. Les 131 « proformas » sont donc un **majorant** ; le nombre réel de proformas strictement distincts est à confirmer. Voir §7.6.

### 2.5 Classement des 15 premiers clients (CA brut)

| Rang | Client | Type | Nb | CA brut (FCFA) | Part | Panier moyen | Médiane | Proformas | Période | Véh. | CA retenu est. |
|---:|---|---|---:|---:|---:|---:|---:|---:|---|---:|---:|
| 1 | UNHCR | Organisation internationale | 50 | 16 035 082 | 19,85 % | 320 702 | 221 121 | 27/50 | 2026-02-04 → 2026-07-29 | 28 | 15 659 376 |
| 2 | CFAO MOBILITY CAMEROON | Entreprise | 54 | 11 661 882 | 14,44 % | 215 961 | 178 513 | 28/54 | 2026-02-16 → 2026-11-11 | 28 | 11 661 882 |
| 3 | OIM | Organisation internationale | 11 | 8 765 157 | 10,85 % | 796 832 | 316 550 | 5/11 | 2026-05-08 → 2026-11-23 | 6 | 4 655 357 |
| 4 | ACTION CONTRE LA FAIM | ONG | 28 | 7 979 425 | 9,88 % | 284 979 | 115 000 | 15/28 | 2026-05-11 → 2026-11-25 | 8 | 7 761 425 |
| 5 | OLAM CAMEROUN SA | Entreprise | 15 | 5 147 414 | 6,37 % | 343 161 | 185 894 | 9/15 | 2024-04-19 → 2026-11-27 | 3 | 3 805 814 |
| 6 | CICR | Organisation internationale | 6 | 3 671 000 | 4,55 % | 611 833 | 113 750 | 0/6 | 2026-07-21 → 2026-10-26 | 1 | 3 671 000 |
| 7 | FEICOM | Administration | 12 | 3 486 364 | 4,32 % | 290 530 | 156 870 | 6/12 | 2026-06-18 → 2026-10-30 | 4 | 3 486 364 |
| 8 | OCHA | Organisation internationale | 4 | 2 477 340 | 3,07 % | 619 335 | 575 916 | 3/4 | 2026-05-08 → 2026-11-09 | 3 | 2 160 790 |
| 9 | FONDATION BETHLEEM | ONG | 1 | 2 385 000 | 2,95 % | 2 385 000 | 2 385 000 | 0/1 | 2026-09-18 → 2026-09-18 | 0 | 2 385 000 |
| 10 | SOLIDARITES INTERNATIONAL | ONG | 9 | 1 736 507 | 2,15 % | 192 945 | 78 240 | 3/9 | 2026-05-20 → 2026-11-23 | 2 | 1 736 507 |
| 11 | PAM | Organisation internationale | 4 | 1 600 750 | 1,98 % | 400 188 | 65 375 | 1/4 | 2026-06-01 → 2026-11-16 | 2 | 1 600 750 |
| 12 | PUI | ONG | 1 | 1 320 000 | 1,63 % | 1 320 000 | 1 320 000 | 1/1 | 2026-10-07 → 2026-10-07 | 0 | 1 320 000 |
| 13 | CCA BANK | Entreprise | 3 | 1 294 153 | 1,60 % | 431 384 | 340 000 | 3/3 | 2026-06-26 → 2026-11-30 | 2 | 1 294 153 |
| 14 | PNUD | Organisation internationale | 4 | 1 258 463 | 1,56 % | 314 616 | 287 823 | 4/4 | 2026-10-27 → 2026-11-17 | 3 | 1 258 463 |
| 15 | CNPS | Administration | 2 | 1 169 828 | 1,45 % | 584 914 | 584 914 | 0/2 | 2026-09-28 → 2026-09-28 | 1 | 1 169 828 |

*Le top 15 concentre 86,65 % du CA brut. La colonne « CA retenu est. » applique les corrections du §7.2 ; elle ne change que deux positions : OCHA passe derrière FONDATION BETHLEEM, OIM recule de 8,77 M à 4,66 M mais reste 4e, OLAM passe de 5,15 M à 3,81 M (5e).*

### 2.6 Clients récurrents hors top 15

| Rang | Client | Type | Nb | CA brut (FCFA) | Panier moyen | Période | Véh. | Proformas |
|---:|---|---|---:|---:|---:|---|---:|---:|
| 17 | SINOHYDRO CORPORATION LIMITED CAMEROON | Entreprise | 2 | 939 339 | 469 670 | 2026-09-16 → 2026-11-16 | 2 | 1/2 |
| 18 | JHPIEGO | ONG | 4 | 743 482 | 185 870 | 2026-06-27 → 2026-09-24 | 1 | 0/4 |
| 19 | PSRDREN | Administration | 2 | 724 241 | 362 120 | 2026-09-10 → 2026-09-10 | 2 | 2/2 |
| 20 | CLIENT NON IDENTIFIE | À confirmer | 3 | 611 500 | 203 833 | 2026-06-22 → 2026-10-14 | 2 | 2/3 |
| 21 | ACMS | ONG | 8 | 604 001 | 75 500 | 2026-06-23 → 2026-12-04 | 3 | 6/8 |
| 24 | GPT (SOLENER / CONSULGAL / LUXAN) | Entreprise | 3 | 435 165 | 145 055 | 2026-05-09 → 2026-06-27 | 3 | 0/3 |
| 27 | PERSONNEL CPS | Interne (personnel CPS) | 4 | 286 000 | 71 500 | 2026-10-09 → 2026-12-04 | 4 | 1/4 |
| 28 | FNE | Administration | 3 | 285 963 | 95 321 | 2026-09-28 → 2026-10-23 | 2 | 0/3 |
| 32 | AFCOOT CANAL+ | Entreprise | 2 | 227 365 | 113 682 | 2025-05-14 → 2026-11-20 | 2 | 1/2 |
| 33 | SIGHT SAVERS | ONG | 2 | 226 896 | 113 448 | 2026-05-26 → 2026-11-11 | 1 | 1/2 |
| 34 | CIMA | Entreprise | 2 | 220 788 | 110 394 | 2026-09-21 → 2026-10-21 | 2 | 0/2 |

Les 26 clients détaillés au §3 sont donc les 15 premiers + ces 11 récurrents. Les 28 autres clients (mono-facture) figurent au §4 et dans l'annexe A.

---

## 3. Profils détaillés des 26 clients importants

Chaque fiche reprend : volumes, CA brut et retenu estimé, panier, période, véhicules, top 5 désignations (occurrences, montant des lignes), familles, fiscalité observée, remises, numérotation, paiement, coordonnées fiables et points de vigilance. Les montants de désignations sont des **sommes de lignes** (hors main-d'œuvre et hors lignes TOTAL) ; ils ne s'additionnent pas au CA.

### UNHCR — rang 1 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 50 factures dont 27 proformas (54,0 %) · **16 035 082 FCFA** · 19,85 % du CA brut · panier moyen 320 702 · médiane 221 121 · min 16 541 / max 1 315 188 · 2026-02-04 → 2026-07-29 · 28 immatriculations (10 factures sans immat) · CA retenu estimé 15 659 376 FCFA.

**Véhicules** — `ITD26106` (5), `ITD25390` (3), `UN618139` (3), `ITD00003RC` (2), `CH028169` (2)….

**Top 5 désignations** — NECESSAIRE BOL (22 occ., 1 279 454 FCFA); SILENT BLOC LAME DE RESSORT (14 occ., 301 828 FCFA); SILENT BLOC BRAS AVANT (10 occ., 922 463 FCFA); SILENT BLOC BARRE STABILISATRICE (8 occ., 134 408 FCFA); ROULEMENT BOL (7 occ., 824 600 FCFA).

**Familles** — Suspension / direction / train roulant (50,9 %); Vidange / entretien (12,0 %); Électricité / batterie / éclairage (11,9 %); Moteur / transmission / embrayage (8,4 %).

**Facturation** — proforma majoritaire ; fiscalité : AIR 5,5 % (40 mentions); AIR 2,2 % (10 mentions) ; remise : 34 factures avec remise en % — 15% (146 lignes) ; numérotation : UNHCR · format dominant `NNN/UNHCR/CPS/NNN` · ex. `0003/CPS/22026`, `0166/UNHCR/CPS/526`, `00200/CPS/2026`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (50/50 factures).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 10 factures sans immatriculation exploitable ; 28 immatriculations suivies ; 15 % de remise sur 34 factures (146 lignes). Des factures UNHCR sont classées en CFAO (dont 0183, 0096, 0097, 0102, 0136) et 4 XML UNHCR reprennent les coordonnées CFAO. Les libellés XML distinguent UNHCR PC, IMC, INTERSOS, JRS : à modéliser comme sous-programmes. Paires à examiner : 0011/0027 et 0013/0043 (proforma/facture probables), 0030/0050 (doublon résiduel probable, 375 706).

*Signaux machine : `10_facture(s)_sans_immatriculation`, `impacte_par_corrections_ou_doublons_voir_rapport`, `4_factures_XML_portent_les_coordonnees_CFAO_a_ignorer`, `paiement_renseigne_50_sur_50`.*

---

### CFAO MOBILITY CAMEROON — rang 2 au CA brut

*Entreprise — typologie haute*

**Chiffres** — 54 factures dont 28 proformas (51,9 %) · **11 661 882 FCFA** · 14,44 % du CA brut · panier moyen 215 961 · médiane 178 513 · min 40 000 / max 819 947 · 2026-02-16 → 2026-11-11 · 28 immatriculations (5 factures sans immat) · CA retenu estimé 11 661 882 FCFA.

**Véhicules** — `ITD25390` (3), `ITD26106` (3), `LT482NP` (3), `ITD061277` (3), `ITD26119` (3)….

**Top 5 désignations** — GRAISSE (37 occ., 247 707 FCFA); HUILE MOTEUR (36 occ., 1 977 075 FCFA); FILTRE A HUILE (36 occ., 752 954 FCFA); LIQUIDE DE REFROIDISSEMENT (35 occ., 201 861 FCFA); LIQUIDE LAVE-GLACE (35 occ., 101 541 FCFA).

**Familles** — Vidange / entretien (51,6 %); Électricité / batterie / éclairage (13,2 %); Suspension / direction / train roulant (12,4 %); Freins (12,0 %).

**Facturation** — proforma majoritaire ; fiscalité : TVA 19,25 % (2 mentions); TVA 2,2 % (1 mention); AIR 5,5 % (33 mentions); AIR 2,2 % (7 mentions); IR 2,2 % (9 mentions) ; remise : 29 factures avec remise en % — 15% (127 lignes) ; numérotation : CFAO · format dominant `NNN/CFAO/CPS/NNN` · ex. `00233/CFAO/CPS/526`, `0099/CFAO/CPS/526`, `02/CFAO/CPS/526`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (54/54 factures).

**Coordonnées** — NUI/N° stat. `M 097100000634` ; RCCM/RC `RC/DLA/1987B/4060` ; BP 1217 DLA / Z.I 1217 BONABERI ; tél. 233 50 64 00 / 233 42 64 10. *Source : XML factures CFAO (n=54) ; champ bc (n=12).*

**Points de vigilance** — 29 factures avec remise 15 % (127 lignes) ; forfaits SERVICE A (9 × 161 353) et SERVICE B (3 × 215 171). 12 factures sont dans le dossier FACT UNHCR, dont 8 portent IR 2,2 % (9 factures CFAO avec IR au total) ; 5 ont un libellé XML UNHCR (PC/INTERSOS). Attribution à réaffirmer. Coordonnées complètes dans le XML : NUI M 097100000634, RCCM RC/DLA/1987B/4060, BP 1217 DLA, tél. 233 50 64 00 / 233 42 64 10 ; 12 N°BC (PO13 8872, PO010065…).

*Signaux machine : `5_facture(s)_sans_immatriculation`, `paiement_renseigne_54_sur_54`.*

---

### OIM — rang 3 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 11 factures dont 5 proformas (45,5 %) · **8 765 157 FCFA** · 10,85 % du CA brut · panier moyen 796 832 · médiane 316 550 · min 94 515 / max 2 054 900 · 2026-05-08 → 2026-11-23 · 6 immatriculations (0 facture sans immat) · CA retenu estimé 4 655 357 FCFA.

**Véhicules** — `186CD03` (3), `186CD06` (2), `186CD10` (2), `AHJDK8CD800936170CD18610` (2), `JTEB71J407030735` (1)….

**Top 5 désignations** — HUILE MOTEUR (6 occ., 324 775 FCFA); FILTRE A GASOIL (6 occ., 141 888 FCFA); FILTRE A HUILE (6 occ., 121 596 FCFA); VITRAGE / ESSUIE-GLACE (6 occ., 81 000 FCFA); GRAISSE (6 occ., 36 100 FCFA).

**Familles** — Suspension / direction / train roulant (38,6 %); Freins (26,8 %); Vidange / entretien (20,0 %); Divers / consommables (9,7 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 5,5 % (1 mention) ; remise : 1 facture avec remise en % — 15% (4 lignes) ; numérotation : OIM · format dominant `NNN/CPS/OIM/NNNNNN` · ex. `0011/CPS/2025`, `0022/CPS/2025`, `0022/OIM/CPS/526`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (1/11 factures).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — CA brut 8 765 157 FCFA dont 2 copies erronées de la facture OLAM (0047, 0266 : 2 054 900 chacune au lieu de 713 300) → CA corrigé 6 081 957, puis 4 655 357 après retrait des copies. 0016 est un doublon probable de 0015 (OCHA, 316 550) ; 0018 (186CD03) est une facture distincte. 2 factures sans date ; 6 immatriculations. Bloc paiement présent sur 1/11 facture seulement.

*Signaux machine : `2_facture(s)_sans_date`, `impacte_par_corrections_ou_doublons_voir_rapport`, `paiement_renseigne_1_sur_11`.*

---

### ACTION CONTRE LA FAIM — rang 4 au CA brut

*ONG — typologie haute*

**Chiffres** — 28 factures dont 15 proformas (53,6 %) · **7 979 425 FCFA** · 9,88 % du CA brut · panier moyen 284 979 · médiane 115 000 · min 5 000 / max 1 250 000 · 2026-05-11 → 2026-11-25 · 8 immatriculations (11 factures sans immat) · CA retenu estimé 7 761 425 FCFA.

**Véhicules** — `CE030PD` (4), `NO832BB` (4), `CE204KW` (2), `CE150PK` (2), `CE315NO` (2)….

**Top 5 désignations** — HUILE MOTEUR (13 occ., 627 000 FCFA); FILTRE A HUILE (13 occ., 154 000 FCFA); FILTRE A GASOIL (12 occ., 213 000 FCFA); GRAISSE (10 occ., 50 000 FCFA); PNEU (8 occ., 4 400 000 FCFA).

**Familles** — Pneumatiques (58,6 %); Vidange / entretien (19,5 %); Électricité / batterie / éclairage (6,5 %); Suspension / direction / train roulant (5,6 %).

**Facturation** — proforma majoritaire ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : ACF · format dominant `NNNN/ACF/CPS/NNNN` · ex. `006/ACF/CPS/526`, `0011/ACF/CPS/626`, `0012/ACF/CPS/726`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (1/28 factures).

**Coordonnées** — NUI/N° stat. `M 11412219174Y` ; BP 1778. *Source : XML facture HIST-FAC-0021.*

**Points de vigilance** — 8 factures sans date (dont 6 sans immatriculation) ; 11 factures sans immatriculation exploitable ; 28 factures dont 15 proformas. Pneus = 58,6 % du montant des lignes ; doublons résiduels 0193/0259 (115 000), 0226/0238 (103 000) ; paire proforma/facture 0176/0258 (84 500). Bloc paiement présent sur 1/28 facture ; coordonnées partielles : NUI M 11412219174Y, BP 1778 (XML HIST-FAC-0021).

*Signaux machine : `8_facture(s)_sans_date`, `11_facture(s)_sans_immatriculation`, `impacte_par_corrections_ou_doublons_voir_rapport`, `paiement_renseigne_1_sur_28`.*

---

### OLAM CAMEROUN SA — rang 5 au CA brut

*Entreprise — typologie haute*

**Chiffres** — 15 factures dont 9 proformas (60,0 %) · **5 147 414 FCFA** · 6,37 % du CA brut · panier moyen 343 161 · médiane 185 894 · min 79 369 / max 2 054 900 · 2024-04-19 → 2026-11-27 · 3 immatriculations (0 facture sans immat) · CA retenu estimé 3 805 814 FCFA.

**Véhicules** — `LT184ME` (13), `186CD10` (1), `LT5753S` (1).

**Top 5 désignations** — HUILE MOTEUR (7 occ., 312 000 FCFA); FILTRE A GASOIL (7 occ., 190 000 FCFA); FILTRE A HUILE (7 occ., 132 000 FCFA); GRAISSE (7 occ., 37 000 FCFA); LIQUIDE DE REFROIDISSEMENT (6 occ., 36 702 FCFA).

**Familles** — Vidange / entretien (31,8 %); Freins (31,3 %); Pneumatiques (14,3 %); Suspension / direction / train roulant (8,8 %).

**Facturation** — proforma majoritaire ; fiscalité : AIR 5,5 % (13 mentions) ; remise : aucune remise en % observée ; numérotation : OLAM · format dominant `NNN/OLAM/CPS/NNN` · ex. `250010:/CPS/2023`, `0044/OLAM/CPS/2025`, `251477/CPS/2025`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — NUI/N° stat. `7844101S` ; RCCM/RC `RC .DLA/1995 /B/014347/CC.M059500001389L` ; capital 200 000 000 FCFA. *Source : En-tête facture OLAM (HIST-FAC-0001, 0047, 0266, 0239, 0181).*

**Points de vigilance** — Seul client avec identifiants fiscaux complets dans le texte : RC .DLA/1995 /B/014347/CC.M059500001389L, N°STATISTIQUE 7844101S, capital 200 000 000 FCFA. La facture OLAM 0040/CPS/2023 est dupliquée 3 fois (0001, 0047, 0266) avec un montant erroné de 2 054 900 ; CA corrigé 3 805 814. Plus ancienne date : 2024-04-19. 3 immatriculations (LT 184 ME ×13, 186CD10, LT 5753 S) ; AIR 5,5 % (13 mentions) ; bloc paiement absent (0/15).

*Signaux machine : `impacte_par_corrections_ou_doublons_voir_rapport`, `des_XML_contiennent_les_coordonnees_du_tiers_NAZIFA_AUTO`.*

---

### CICR — rang 6 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 6 factures dont 0 proforma (0,0 %) · **3 671 000 FCFA** · 4,55 % du CA brut · panier moyen 611 833 · médiane 113 750 · min 10 500 / max 2 996 000 · 2026-07-21 → 2026-10-26 · 1 immatriculation (4 factures sans immat) · CA retenu estimé 3 671 000 FCFA.

**Véhicules** — `ITD25246` (2).

**Top 5 désignations** — SILENT BLOC (AUTRE) (3 occ., 80 000 FCFA); COURROIE (AUTRE) (3 occ., 33 000 FCFA); VITRAGE / ESSUIE-GLACE (3 occ., 30 000 FCFA); ECLAIRAGE (2 occ., 80 000 FCFA); CABLE FREIN PARKING (2 occ., 70 000 FCFA).

**Familles** — Moteur / transmission / embrayage (29,0 %); Suspension / direction / train roulant (18,7 %); Électricité / batterie / éclairage (15,8 %); Freins (10,9 %).

**Facturation** — facture ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `0011/CPS/726`, `001/CPS/926`, `003/CPS/926` · 1 sans numéro.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 6 factures sur un seul véhicule ; l'« offre » HIST-FAC-0211 (2 996 000 FCFA, 67 lignes, sans date ni numéro) représente 81,6 % du CA ; hors offre : 675 000 FCFA sur 5 factures. 0 proforma ; AIR 5,5 % (2 mentions) ; 4 factures sans marqueur fiscal ; bloc paiement absent.

*Signaux machine : `4_facture(s)_sans_immatriculation`.*

---

### FEICOM — rang 7 au CA brut

*Administration — typologie haute*

**Chiffres** — 12 factures dont 6 proformas (50,0 %) · **3 486 364 FCFA** · 4,32 % du CA brut · panier moyen 290 530 · médiane 156 870 · min 18 900 / max 942 974 · 2026-06-18 → 2026-10-30 · 4 immatriculations (2 factures sans immat) · CA retenu estimé 3 486 364 FCFA.

**Véhicules** — `CE575LB` (5), `CE529LB` (2), `CE231IG` (2), `NO832BB` (1).

**Top 5 désignations** — SILENT BLOC BRAS AVANT (6 occ., 540 000 FCFA); HUILE MOTEUR (5 occ., 242 000 FCFA); FILTRE A HUILE (5 occ., 144 000 FCFA); GRAISSE (5 occ., 40 000 FCFA); FILTRE A GASOIL (4 occ., 160 500 FCFA).

**Familles** — Suspension / direction / train roulant (53,8 %); Vidange / entretien (21,4 %); Moteur / transmission / embrayage (9,6 %); Freins (7,3 %).

**Facturation** — mix proforma/facture ; fiscalité : TVA 19,25 % (11 mentions); AIR 5,5 % (11 mentions) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNNN/CPS/NNN` · ex. `0013/CPS/526`, `0012/CPS/626`, `0014/CPS/726`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — TVA 19,25 % + AIR 5,5 % sur 11/12 factures ; le document calcule NET À PERCEVOIR = HT − AIR (ex. 997 856 − 54 882 = 942 974) et MONTANT TTC = HT + TVA + AIR. 4 factures sans date ; 4 immatriculations ; 6 proformas ; alias « FEICOM — CHEF D'AGENCE » (143 000) à fusionner sous réserve. Un XML porte le NUI CPS M021812675810Z : ne pas l'attribuer à FEICOM. Bloc paiement absent (0/12).

*Signaux machine : `4_facture(s)_sans_date`, `2_facture(s)_sans_immatriculation`, `1_XML_porte_le_NUI_CPS_M021812675810Z_pas_celui_de_FEICOM`.*

---

### OCHA — rang 8 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 4 factures dont 3 proformas (75,0 %) · **2 477 340 FCFA** · 3,07 % du CA brut · panier moyen 619 335 · médiane 575 916 · min 46 500 / max 1 279 008 · 2026-05-08 → 2026-11-09 · 3 immatriculations (0 facture sans immat) · CA retenu estimé 2 160 790 FCFA.

**Véhicules** — `CD12599` (2), `186CD06` (1), `CD12577` (1).

**Top 5 désignations** — GRAISSE (3 occ., 121 314 FCFA); COURROIE D'ALTERNATEUR (3 occ., 89 270 FCFA); ROULEMENT DE PIVOT (2 occ., 235 600 FCFA); HUILE DE PONT (2 occ., 39 240 FCFA); VITRAGE / ESSUIE-GLACE (2 occ., 28 000 FCFA).

**Familles** — Moteur / transmission / embrayage (21,4 %); Suspension / direction / train roulant (20,6 %); Vidange / entretien (19,6 %); Vitrage / visibilité (18,0 %).

**Facturation** — proforma majoritaire ; fiscalité : AIR 5,5 % (1 mention); AIR 2,2 % (2 mentions) ; remise : 2 factures avec remise en % — 15% (19 lignes) ; numérotation : OCHA · format dominant `NNN/OCHA/CPS/NNN` · ex. `0011/CPS/2025`, `001/OCHA/CPS/526`, `002/OCHA/CPS/526`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (3/4 factures).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 4 factures, 3 proformas ; 0015 (316 550) est un doublon probable de 0016 (OIM) → CA retenu estimé 2 160 790. 3 immatriculations ; bloc paiement 3/4 ; 3 proformas.

*Signaux machine : `impacte_par_corrections_ou_doublons_voir_rapport`, `paiement_renseigne_3_sur_4`.*

---

### FONDATION BETHLEEM — rang 9 au CA brut

*ONG — typologie moyenne*

**Chiffres** — 1 facture dont 0 proforma (0,0 %) · **2 385 000 FCFA** · 2,95 % du CA brut · panier moyen 2 385 000 · médiane 2 385 000 · min 2 385 000 / max 2 385 000 · 2026-09-18 → 2026-09-18 · 0 immatriculation (1 facture sans immat) · CA retenu estimé 2 385 000 FCFA.

**Véhicules** — aucune immatriculation dans les factures.

**Top 5 désignations** — MOTEUR COMPLET STDL 200 (1 occ., 1 400 000 FCFA); PNEU (1 occ., 300 000 FCFA); PARE-BRISE (1 occ., 80 000 FCFA); AMORTISSEUR AV ET AR (1 occ., 60 000 FCFA); POTS CLIGNOTANT ARR (1 occ., 30 000 FCFA).

**Familles** — Moteur / transmission / embrayage (74,3 %); Pneumatiques (15,4 %); Vitrage / visibilité (4,1 %); Divers / consommables (3,1 %).

**Facturation** — facture ; fiscalité : TVA 19,25 % (1 mention) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/926`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 1 seule facture : 2 385 000 FCFA = 2 000 000 HT + TVA 19,25 % (385 000) ; moteur complet 1 400 000 + pièces. Aucune immatriculation, aucun proforma, aucun bloc paiement : dossier à documenter.

*Signaux machine : `1_facture(s)_sans_immatriculation`.*

---

### SOLIDARITES INTERNATIONAL — rang 10 au CA brut

*ONG — typologie haute*

**Chiffres** — 9 factures dont 3 proformas (33,3 %) · **1 736 507 FCFA** · 2,15 % du CA brut · panier moyen 192 945 · médiane 78 240 · min 9 780 / max 861 929 · 2026-05-20 → 2026-11-23 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 1 736 507 FCFA.

**Véhicules** — `CE088OE` (8), `CE143P4` (1).

**Top 5 désignations** — HUILE (AUTRE) (4 occ., 32 000 FCFA); SILENT BLOC BRAS AVANT (2 occ., 160 000 FCFA); GRAISSE (2 occ., 80 000 FCFA); COURROIE D'ALTERNATEUR (2 occ., 60 000 FCFA); SILENT BLOC BRAS ARRIERE (2 occ., 60 000 FCFA).

**Familles** — Moteur / transmission / embrayage (44,0 %); Suspension / direction / train roulant (22,9 %); Divers / consommables (11,6 %); Vidange / entretien (10,3 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 2,2 % (9 mentions) ; remise : 2 factures avec remise en % — 15% (10 lignes) ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `0011/CPS/526`, `002/CPS/626`, `003/CPS/626`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (9/9 factures).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 9 factures, 3 proformas ; 2 immatriculations (CE 088 OE ×8) ; AIR 2,2 % (9 mentions) ; remise 15 % sur 2 factures. Bloc paiement 9/9 (Virement/Orange money/Cash, 1 mois).

*Signaux machine : `paiement_renseigne_9_sur_9`.*

---

### PAM — rang 11 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 4 factures dont 1 proforma (25,0 %) · **1 600 750 FCFA** · 1,98 % du CA brut · panier moyen 400 188 · médiane 65 375 · min 20 000 / max 1 450 000 · 2026-06-01 → 2026-11-16 · 2 immatriculations (1 facture sans immat) · CA retenu estimé 1 600 750 FCFA.

**Véhicules** — `151CD36` (2), `151CD46` (1).

**Top 5 désignations** — PNEU (1 occ., 1 350 000 FCFA); BATTERIE (1 occ., 70 000 FCFA); TOLE BLINDE 20CM2 20MM (1 occ., 20 000 FCFA); PEINTURE ANTI ROUILLE (1 occ., 10 000 FCFA); ELECTRODE (1 occ., 750 FCFA).

**Familles** — Pneumatiques (87,1 %); Divers / consommables (6,5 %); Électricité / batterie / éclairage (4,5 %); Tôlerie / peinture / carrosserie (1,9 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 2,2 % (3 mentions) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNNN//CPS/NNN` · ex. `0011//CPS/526`, `0022/CPS/526`, `003//CPS/826`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (3/4 factures).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 4 factures dont 1 proforma de 1 450 000 FCFA (10 pneus XCENT) ; AIR 2,2 % (3 mentions) ; 2 immatriculations ; paiement 3/4.

*Signaux machine : `1_facture(s)_sans_immatriculation`, `paiement_renseigne_3_sur_4`.*

---

### PUI — rang 12 au CA brut

*ONG — typologie haute*

**Chiffres** — 1 facture dont 1 proforma (100,0 %) · **1 320 000 FCFA** · 1,63 % du CA brut · panier moyen 1 320 000 · médiane 1 320 000 · min 1 320 000 / max 1 320 000 · 2026-10-07 → 2026-10-07 · 0 immatriculation (1 facture sans immat) · CA retenu estimé 1 320 000 FCFA.

**Véhicules** — aucune immatriculation dans les factures.

**Top 5 désignations** — PLAQUE DE DESEMBOURBEMENT SYNTETIQUE (1 occ., 945 000 FCFA); SANGLE DE TRACTION 8 TONNES (1 occ., 360 000 FCFA); PELLE BECHE (1 occ., 12 000 FCFA); HOUE (1 occ., 3 000 FCFA).

**Familles** — Divers / consommables (100,0 %).

**Facturation** — proforma majoritaire ; fiscalité : AIR 5,5 % (1 mention) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NN` · ex. `001/CPS/26`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 1 proforma de 1 320 000 FCFA (sangles de traction, plaques de désembourbement) ; AIR 5,5 % ; pas d'immatriculation ; paiement 0/1.

*Signaux machine : `1_facture(s)_sans_immatriculation`, `uniquement_des_proformas`.*

---

### CCA BANK — rang 13 au CA brut

*Entreprise — typologie haute*

**Chiffres** — 3 factures dont 3 proformas (100,0 %) · **1 294 153 FCFA** · 1,60 % du CA brut · panier moyen 431 384 · médiane 340 000 · min 71 775 / max 882 378 · 2026-06-26 → 2026-11-30 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 1 294 153 FCFA.

**Véhicules** — `CE543KL` (2), `CE926ML` (1).

**Top 5 désignations** — TIRANT DE STABILISATION (1 occ., 227 132 FCFA); ROTULE COMPLET (1 occ., 180 000 FCFA); ECLAIRAGE (1 occ., 170 000 FCFA); PLAQUETTES DE FREIN AVANT (1 occ., 106 707 FCFA); GARNITURES DE FREIN ARRIERE (1 occ., 98 102 FCFA).

**Familles** — Suspension / direction / train roulant (43,6 %); Freins (21,4 %); Tôlerie / peinture / carrosserie (14,8 %); Électricité / batterie / éclairage (13,8 %).

**Facturation** — proforma majoritaire ; fiscalité : AIR 5,5 % (2 mentions) ; remise : 1 facture avec remise en % — 15% (5 lignes) ; numérotation : CFAO · format dominant `NNN/CFAO/CPS/NNN` · ex. `001/CFAO/CPS/626`, `002/CFAO/CPS/226`, `003/CFAO/CPS/1126`.

**Paiement** — Virement bancaire/Orange money/Cash ; délai « 1 mois » (3/3 factures).

**Coordonnées** — NUI/N° stat. `M129700010262T` ; RCCM/RC `RC/DLA/2024/19/1740` ; BP BP 2324 DOUALA-CAMEROUN. *Source : XML factures CCA (HIST-FAC-0087, 0140, 0245).*

**Points de vigilance** — 3 proformas, aucune facture finale dans l'archive ; 2 immatriculations ; AIR 5,5 % ; paiement 3/3 ; coordonnées : NUI M129700010262T, RCCM RC/DLA/2024/19/1740, BP 2324 Douala.

*Signaux machine : `uniquement_des_proformas`, `paiement_renseigne_3_sur_3`.*

---

### PNUD — rang 14 au CA brut

*Organisation internationale — typologie haute*

**Chiffres** — 4 factures dont 4 proformas (100,0 %) · **1 258 463 FCFA** · 1,56 % du CA brut · panier moyen 314 616 · médiane 287 823 · min 108 615 / max 574 201 · 2026-10-27 → 2026-11-17 · 3 immatriculations (1 facture sans immat) · CA retenu estimé 1 258 463 FCFA.

**Véhicules** — `CD12588` (1), `IT20731` (1), `IT24347` (1).

**Top 5 désignations** — BATTERIE (3 occ., 349 518 FCFA); ROULEMENT BOL (2 occ., 258 588 FCFA); PNEU (1 occ., 201 913 FCFA); PLAQUETTES DE FREIN AVANT (1 occ., 90 513 FCFA); TAMPON DE CHOC (1 occ., 80 000 FCFA).

**Familles** — Suspension / direction / train roulant (39,2 %); Électricité / batterie / éclairage (29,9 %); Pneumatiques (17,3 %); Freins (13,1 %).

**Facturation** — proforma majoritaire ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : PNUD · format dominant `NNN/PNUD/CPS/NNNN` · ex. `002/PNUD/CPS/1026`, `001/PNUD/CPS/826`, `003/PNUD/CPS/1126`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 4 proformas, aucune facture finale ; 3 immatriculations ; aucun marqueur fiscal ni bloc paiement (0/4).

*Signaux machine : `1_facture(s)_sans_immatriculation`, `uniquement_des_proformas`.*

---

### CNPS — rang 15 au CA brut

*Administration — typologie haute*

**Chiffres** — 2 factures dont 0 proforma (0,0 %) · **1 169 828 FCFA** · 1,45 % du CA brut · panier moyen 584 914 · médiane 584 914 · min 544 810 / max 625 018 · 2026-09-28 → 2026-09-28 · 1 immatriculation (0 facture sans immat) · CA retenu estimé 1 169 828 FCFA.

**Véhicules** — `CE484KH` (2).

**Top 5 désignations** — PARRE BRISE (2 occ., 395 000 FCFA); POMPE DE DIRECTION (2 occ., 190 000 FCFA); COLLE (2 occ., 80 000 FCFA); CROISION CARDAN AVANT (2 occ., 80 000 FCFA); COURROIE D'ALTERNATEUR (2 occ., 44 444 FCFA).

**Familles** — Divers / consommables (49,7 %); Suspension / direction / train roulant (34,2 %); Climatisation (5,0 %); Électricité / batterie / éclairage (4,5 %).

**Facturation** — facture ; fiscalité : IR 5,5 % (1 mention) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/826`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 2 factures, dont une sans date (625 018) ; IR 5,5 % ; même véhicule CE 484 KH ; paiement 0/2. Les XML CNPS portent les coordonnées de Nazifa Auto Service : ne pas les attribuer à la CNPS.

*Signaux machine : `1_facture(s)_sans_date`, `des_XML_contiennent_les_coordonnees_du_tiers_NAZIFA_AUTO`.*

---

### SINOHYDRO CORPORATION LIMITED CAMEROON — rang 17 au CA brut

*Entreprise — typologie haute*

**Chiffres** — 2 factures dont 1 proforma (50,0 %) · **939 339 FCFA** · 1,16 % du CA brut · panier moyen 469 670 · médiane 469 669 · min 325 000 / max 614 339 · 2026-09-16 → 2026-11-16 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 939 339 FCFA.

**Véhicules** — `EN041AU` (1), `EN376AU` (1).

**Top 5 désignations** — PARE-BRISE (2 occ., 774 339 FCFA); COLLE (2 occ., 40 000 FCFA); ACCESSOIRES (2 occ., 25 000 FCFA).

**Familles** — Vitrage / visibilité (92,3 %); Divers / consommables (7,7 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 5,5 % (2 mentions) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNNN/CPS/NNN` · ex. `0022/CPS/826`, `003/CPS/1126`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — NUI/N° stat. `M111000 034301 Z` ; BP 34515 YAOUNDE. *Source : XML factures SINOHYDRO (HIST-FAC-0172, 0225).*

**Points de vigilance** — 2 factures pare-brise (534 339 puis 235 000) ; AIR 5,5 % ; 2 immatriculations ; coordonnées : NUI M111000 034301 Z, BP 34515 Yaoundé ; paiement 0/2.

---

### JHPIEGO — rang 18 au CA brut

*ONG — typologie haute*

**Chiffres** — 4 factures dont 0 proforma (0,0 %) · **743 482 FCFA** · 0,92 % du CA brut · panier moyen 185 870 · médiane 126 750 · min 10 000 / max 479 982 · 2026-06-27 → 2026-09-24 · 1 immatriculation (0 facture sans immat) · CA retenu estimé 743 482 FCFA.

**Véhicules** — `CE657KT` (4).

**Top 5 désignations** — HUILE MOTEUR (2 occ., 57 000 FCFA); PLATEAU D'EMBRAYAGE (1 occ., 111 500 FCFA); DISQUE D'EMBRAYAGE (1 occ., 90 550 FCFA); GARNITURES DE FREIN ARRIERE (1 occ., 65 000 FCFA); PLAQUETTES DE FREIN AVANT (1 occ., 50 000 FCFA).

**Familles** — Moteur / transmission / embrayage (48,0 %); Freins (21,4 %); Vidange / entretien (18,7 %); Électricité / batterie / éclairage (5,3 %).

**Facturation** — facture ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/626`, `002/CPS/726`, `003/CPS/926`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 4 factures sur un seul véhicule CE 657 KT ; 0 proforma ; aucun marqueur fiscal ; embrayage + freins ; paiement 0/4.

---

### PSRDREN — rang 19 au CA brut

*Administration — typologie faible*

**Chiffres** — 2 factures dont 2 proformas (100,0 %) · **724 241 FCFA** · 0,90 % du CA brut · panier moyen 362 120 · médiane 362 120 · min 276 651 / max 447 590 · 2026-09-10 → 2026-09-10 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 724 241 FCFA.

**Véhicules** — `CA2721E` (1), `CA1374E` (1).

**Top 5 désignations** — DISQUE DE FREIN (1 occ., 189 380 FCFA); TIRAN DE SATABILISATION AV (1 occ., 153 176 FCFA); GARNITURES DE FREIN ARRIERE (1 occ., 97 475 FCFA); PLAQUETTES DE FREIN AVANT (1 occ., 77 742 FCFA); HUILE MOTEUR (1 occ., 44 000 FCFA).

**Familles** — Freins (52,9 %); Vidange / entretien (24,7 %); Divers / consommables (22,2 %); Électricité / batterie / éclairage (0,1 %).

**Facturation** — proforma majoritaire ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/926`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 2 proformas, 2 immatriculations (CA 1374 E, CA 2721 E), 724 241 FCFA ; freins 52,9 % ; acronyme à confirmer ; paiement 0/2.

*Signaux machine : `acronyme_a_confirmer`, `uniquement_des_proformas`.*

---

### CLIENT NON IDENTIFIE — rang 20 au CA brut

*À confirmer — typologie faible*

**Chiffres** — 3 factures dont 2 proformas (66,7 %) · **611 500 FCFA** · 0,76 % du CA brut · panier moyen 203 833 · médiane 114 000 · min 25 000 / max 472 500 · 2026-06-22 → 2026-10-14 · 2 immatriculations (1 facture sans immat) · CA retenu estimé 611 500 FCFA.

**Véhicules** — `649558` (1), `LT603MC` (1).

**Top 5 désignations** — PORTIERE AV DROIT (1 occ., 250 000 FCFA); FILTRE A AIR (1 occ., 35 000 FCFA); POT DE PEINTURE (1 occ., 30 000 FCFA); POT DE VERNIS (1 occ., 30 000 FCFA); HUILE MOTEUR (1 occ., 24 000 FCFA).

**Familles** — Tôlerie / peinture / carrosserie (71,9 %); Vidange / entretien (21,2 %); Divers / consommables (6,9 %).

**Facturation** — proforma majoritaire ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/726`, `001/CPS/26` · 1 sans numéro.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 3 factures, 611 500 FCFA, 2 proformas, 2 immatriculations : à identifier en priorité (sources DG, FACTURE, FACT PROFORMA).

*Signaux machine : `client_a_identifier`, `1_facture(s)_sans_immatriculation`.*

---

### ACMS — rang 21 au CA brut

*ONG — typologie moyenne*

**Chiffres** — 8 factures dont 6 proformas (75,0 %) · **604 001 FCFA** · 0,75 % du CA brut · panier moyen 75 500 · médiane 72 250 · min 4 000 / max 226 000 · 2026-06-23 → 2026-12-04 · 3 immatriculations (0 facture sans immat) · CA retenu estimé 604 001 FCFA.

**Véhicules** — `CE580LQ` (6), `CE577LQ` (1), `CE937IJ` (1).

**Top 5 désignations** — CLIMATISATION (2 occ., 40 000 FCFA); MINI ALARME (2 occ., 30 000 FCFA); PNEU (2 occ., 0 FCFA); PARE-BRISE (1 occ., 180 000 FCFA); METRE CYLINDRE (1 occ., 40 000 FCFA).

**Familles** — Vitrage / visibilité (37,5 %); Divers / consommables (26,2 %); Suspension / direction / train roulant (19,9 %); Climatisation (8,0 %).

**Facturation** — proforma majoritaire ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : ACMS · format dominant `NNN/ACMS/CPS/NN` · ex. `001/CMS/CPS/626`, `002/CMS/CPS/626`, `002/ACMS/CPS/826`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 8 factures, 6 proformas, 3 immatriculations (CE 580 LQ ×6) ; 604 001 FCFA ; aucun marqueur fiscal ; paiement 0/8. ACMS = probable Association Camerounaise pour le Marketing Social ; type à confirmer.

---

### GPT (SOLENER / CONSULGAL / LUXAN) — rang 24 au CA brut

*Entreprise — typologie moyenne*

**Chiffres** — 3 factures dont 0 proforma (0,0 %) · **435 165 FCFA** · 0,54 % du CA brut · panier moyen 145 055 · médiane 117 732 · min 117 732 / max 199 701 · 2026-05-09 → 2026-06-27 · 3 immatriculations (0 facture sans immat) · CA retenu estimé 435 165 FCFA.

**Véhicules** — `078PD` (1), `CE081PD` (1), `GE016APCH` (1).

**Top 5 désignations** — HUILE MOTEUR (3 occ., 137 500 FCFA); FILTRE A GASOIL (3 occ., 81 465 FCFA); FILTRE A HUILE (3 occ., 39 300 FCFA); LIQUIDE DE REFROIDISSEMENT (3 occ., 18 351 FCFA); GRAISSE (3 occ., 15 100 FCFA).

**Familles** — Vidange / entretien (100,0 %).

**Facturation** — facture ; fiscalité : aucun marqueur fiscal détecté ; remise : 1 facture avec remise en % — 15% (4 lignes), 5% (1 ligne) ; numérotation : sans segment client · format dominant `NNNNN/CPS/NNN` · ex. `00011/CPS/526`, `00022/CPS/526`, `00033/CPS/626`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 3 factures, 3 immatriculations, 100 % vidange/entretien ; remises 15 % et 5 % (HIST-FAC-0093) ; paiement 0/3.

*Signaux machine : `groupement_a_confirmer`.*

---

### PERSONNEL CPS — rang 27 au CA brut

*Interne (personnel CPS) — typologie haute*

**Chiffres** — 4 factures dont 1 proforma (25,0 %) · **286 000 FCFA** · 0,35 % du CA brut · panier moyen 71 500 · médiane 62 000 · min 30 000 / max 132 000 · 2026-10-09 → 2026-12-04 · 4 immatriculations (0 facture sans immat) · CA retenu estimé 286 000 FCFA.

**Véhicules** — `AD844AX` (1), `LT338NW` (1), `125CD26` (1), `EN428AR` (1).

**Top 5 désignations** — GRAISSE (2 occ., 7 000 FCFA); COMPLET AMORT AV (1 occ., 50 000 FCFA); HUILE MOTEUR (1 occ., 44 000 FCFA); COMPLET AMORT ARR (1 occ., 40 000 FCFA); REMPLACEMENT FILTRE A GAZOIL (1 occ., 25 000 FCFA).

**Familles** — Divers / consommables (47,6 %); Vidange / entretien (22,1 %); Climatisation (15,2 %); Électricité / batterie / éclairage (10,8 %).

**Facturation** — mix proforma/facture ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NN` · ex. `001/CPS/26`, `001/CPS/1226`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 4 factures internes, 4 immatriculations, 1 proforma ; 286 000 FCFA à isoler du CA externe ; paiement 0/4.

*Signaux machine : `client_interne`.*

---

### FNE — rang 28 au CA brut

*Administration — typologie haute*

**Chiffres** — 3 factures dont 0 proforma (0,0 %) · **285 963 FCFA** · 0,35 % du CA brut · panier moyen 95 321 · médiane 98 000 · min 77 963 / max 110 000 · 2026-09-28 → 2026-10-23 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 285 963 FCFA.

**Véhicules** — `CE362HK` (2), `117PY` (1).

**Top 5 désignations** — HUILE MOTEUR (3 occ., 132 000 FCFA); FILTRE A GASOIL (2 occ., 50 000 FCFA); FILTRE A HUILE (2 occ., 25 000 FCFA); GRAISSE (2 occ., 12 000 FCFA); HUILE (AUTRE) (1 occ., 18 000 FCFA).

**Familles** — Vidange / entretien (94,0 %); Climatisation (6,0 %).

**Facturation** — facture ; fiscalité : TVA 19,25 % (2 mentions); AIR 5,5 % (1 mention); IR 5,5 % (1 mention) ; remise : aucune remise en % observée ; numérotation : FNE · format dominant `NNN/FNE/CPS/NN` · ex. `001/FNE/CPS/926`, `003/FNE/CPS/26`, `002/FNE/CPS/26`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 3 factures, 2 immatriculations ; TVA 19,25 % (2 mentions) + IR 5,5 % (1) ; 285 963 FCFA ; paiement 0/3.

---

### AFCOOT CANAL+ — rang 32 au CA brut

*Entreprise — typologie moyenne*

**Chiffres** — 2 factures dont 1 proforma (50,0 %) · **227 365 FCFA** · 0,28 % du CA brut · panier moyen 113 682 · médiane 113 682 · min 79 000 / max 148 365 · 2025-05-14 → 2026-11-20 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 227 365 FCFA.

**Véhicules** — `CE746NN` (1), `LT869LK` (1).

**Top 5 désignations** — HUILE MOTEUR (2 occ., 93 500 FCFA); FILTRE A HUILE (2 occ., 31 500 FCFA); FILTRE A AIR (1 occ., 35 000 FCFA); FILTRE A GASOIL (1 occ., 25 000 FCFA); FILTRE A POLLEN (1 occ., 25 000 FCFA).

**Familles** — Vidange / entretien (100,0 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 5,5 % (1 mention) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNNN/CPS/NNN` · ex. `0001/CPS/626`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — NUI/N° stat. `M090800025753K` ; RCCM/RC `RC/DLA/2008/B1657` ; BP DOUALA (CANAL+). *Source : XML facture HIST-FAC-0003.*

**Points de vigilance** — 2 factures, dont 0001/CPS/626 datée 2025-05-14 (à vérifier) ; coordonnées Canal+ Douala : NUI M090800025753K, RCCM RC/DLA/2008/B1657 ; paiement 0/2. 0058 : 2 immatriculations CE 746 NN et LT 869 LK.

---

### SIGHT SAVERS — rang 33 au CA brut

*ONG — typologie haute*

**Chiffres** — 2 factures dont 1 proforma (50,0 %) · **226 896 FCFA** · 0,28 % du CA brut · panier moyen 113 448 · médiane 113 448 · min 30 807 / max 196 089 · 2026-05-26 → 2026-11-11 · 1 immatriculation (0 facture sans immat) · CA retenu estimé 226 896 FCFA.

**Véhicules** — `IT25570` (2).

**Top 5 désignations** — GRAISSE (3 occ., 13 000 FCFA); TIGE BARRE STABILISATRICE (1 occ., 60 000 FCFA); SOUFLET CARDANT (1 occ., 50 000 FCFA); SILENT BLOC AMORTISSEUR (1 occ., 30 000 FCFA); COLLE SILICONE (1 occ., 14 000 FCFA).

**Familles** — Suspension / direction / train roulant (47,9 %); Divers / consommables (44,3 %); Vidange / entretien (7,8 %).

**Facturation** — mix proforma/facture ; fiscalité : AIR 2,2 % (2 mentions) ; remise : aucune remise en % observée ; numérotation : sans segment client · format dominant `NNN/CPS/NNN` · ex. `001/CPS/526`, `002/CPS/526`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 2 factures, 1 immatriculation IT 25570 ; AIR 2,2 % ; 226 896 FCFA ; paiement 0/2.

---

### CIMA — rang 34 au CA brut

*Entreprise — typologie faible*

**Chiffres** — 2 factures dont 0 proforma (0,0 %) · **220 788 FCFA** · 0,27 % du CA brut · panier moyen 110 394 · médiane 110 394 · min 110 394 / max 110 394 · 2026-09-21 → 2026-10-21 · 2 immatriculations (0 facture sans immat) · CA retenu estimé 220 788 FCFA.

**Véhicules** — `651106` (1), `651168` (1).

**Top 5 désignations** — HUILE MOTEUR (2 occ., 88 000 FCFA); FILTRE A HUILE (2 occ., 42 400 FCFA); LIQUIDE DE REFROIDISSEMENT (2 occ., 12 234 FCFA); GRAISSE (2 occ., 12 000 FCFA); LIQUIDE LAVE-GLACE (2 occ., 6 154 FCFA).

**Familles** — Vidange / entretien (100,0 %).

**Facturation** — facture ; fiscalité : aucun marqueur fiscal détecté ; remise : aucune remise en % observée ; numérotation : CIMA · format dominant `NNN/CPS/NNN` · ex. `001/CPS/926`, `001/CPS/CIMA/2026`.

**Paiement** — à confirmer (bloc paiement absent des factures de ce client).

**Coordonnées** — à confirmer (aucune coordonnée fiscale fiable dans l'archive).

**Points de vigilance** — 2 factures au même montant 110 394 FCFA, 2 immatriculations (651106, 651168) ; type d'entité à confirmer ; paiement 0/2.

*Signaux machine : `type_entite_a_confirmer`.*

---

## 4. Les autres clients (28 mono-factures hors top 15)

Ces 28 clients pèsent 5 469 072 FCFA (6,8 % du CA). Deux mono-factures sont déjà dans le top 15 (FONDATION BETHLEEM, PUI) ; les 28 ci-dessous sont les autres.

| Client | Type | Nb | CA brut | Panier | Date (`dates[0]`) | Véh. | Proformas |
|---|---|---:|---:|---:|---|---:|---:|
| DAKAWA EPOUSE MOSSA GERMAINE | Particulier | 1 | 953 000 | 953 000 | 2026-04-18 | 1 | 1 |
| UNDSS (PNUD) | Organisation internationale | 1 | 500 500 | 500 500 | 2026-12-01 | 1 | 1 |
| ZHONGLIN INTERNATIONAL CONSTRUCTION | Entreprise | 1 | 482 611 | 482 611 | 2026-09-02 | 1 | 0 |
| CONSEIL REGIONAL | Administration | 1 | 324 294 | 324 294 | 2026-05-15 | 1 | 0 |
| HYSACAM | Entreprise | 1 | 286 343 | 286 343 | 2026-08-27 | 1 | 0 |
| UNOWAS | Organisation internationale | 1 | 279 226 | 279 226 | 2026-10-15 | 1 | 1 |
| CRM | À confirmer | 1 | 278 435 | 278 435 | 2026-08-12 | 1 | 0 |
| TPGM | Entreprise | 1 | 258 000 | 258 000 | 2026-07-11 | 1 | 0 |
| TOLERIE PEINTURE | À confirmer | 1 | 172 500 | 172 500 | 2026-08-31 | 1 | 0 |
| STE SADJO BABA SARL | Entreprise | 1 | 161 353 | 161 353 | 2026-05-25 | 1 | 1 |
| GMC ASSURANCE | Entreprise | 1 | 160 000 | 160 000 | — | 0 | 0 |
| SCTB | Entreprise | 1 | 154 885 | 154 885 | 2026-08-17 | 1 | 0 |
| SURETE NATIONALE | Administration | 1 | 150 000 | 150 000 | 2026-08-05 | 1 | 0 |
| FEICOM — CHEF D'AGENCE | Administration | 1 | 143 000 | 143 000 | 2026-12-11 | 1 | 1 |
| COOPERATION CAMEROUN-TCHAD | Administration | 1 | 135 000 | 135 000 | 2026-10-05 | 1 | 0 |
| GROUPEMENT AE/WFP/GIC | Entreprise | 1 | 134 744 | 134 744 | 2026-09-08 | 1 | 0 |
| PROLOG | Entreprise | 1 | 119 691 | 119 691 | 2026-07-21 | 1 | 1 |
| MISSION DU CONTROLE | Administration | 1 | 112 194 | 112 194 | 2026-12-07 | 1 | 0 |
| CABTAL | ONG | 1 | 102 742 | 102 742 | 2026-09-15 | 1 | 0 |
| DRC | ONG | 1 | 102 742 | 102 742 | 2026-08-24 | 1 | 1 |
| LABORES GAROUA | Entreprise | 1 | 95 000 | 95 000 | 2026-11-22 | 1 | 1 |
| DELEGATION (MME LE DELEGUE) | Administration | 1 | 74 500 | 74 500 | 2026-10-29 | 1 | 1 |
| FONDS REGIONAL | Administration | 1 | 70 000 | 70 000 | 2026-09-11 | 1 | 1 |
| GOOD NEIGHBORS CAMEROON | ONG | 1 | 70 000 | 70 000 | 2026-12-04 | 0 | 0 |
| WORLD SERVICE | ONG | 1 | 59 812 | 59 812 | 2026-09-03 | 1 | 1 |
| NESTLE | Entreprise | 1 | 43 500 | 43 500 | 2026-07-20 | 1 | 0 |
| RAZEL | Entreprise | 1 | 35 000 | 35 000 | 2026-09-03 | 1 | 1 |
| COLLEGE PROTESTANT DU NORD | Autre (établissement scolaire) | 1 | 10 000 | 10 000 | 2026-10-15 | 0 | 0 |

À noter : **DAKAWA EPOUSE MOSSA GERMAINE** (953 000, particulier), **UNDSS (PNUD)** (500 500), **ZHONGLIN** (482 611), **CONSEIL REGIONAL** (324 294), **HYSACAM** (286 343), **TPGM** (258 000, tôlerie), **TOLERIE PEINTURE** (172 500 : libellé d'activité, client à identifier), **GMC ASSURANCE** (160 000 : net après franchise de 50 000 sur un total de 210 000), **CLIENT NON IDENTIFIE** (déjà détaillé, 3 factures).

---

## 5. Analyse des véhicules

### 5.1 Chiffres clés

- **124 valeurs d'immatriculation distinctes** dans les factures (`immatriculation` brute) → **115 identifiants après normalisation** (espaces, suffixes `DOIT`, variantes `CE 030PD`/`CE 030 PD`). Ce ne sont pas 124 véhicules physiques confirmés : il s'agit de 124 chaînes distinctes.
- **34 factures sans immatriculation brute** (40 après nettoyage) ; les plus concernés : ACF 11, UNHCR 9, CICR 4, CFAO 3.
- **Marques** : le champ `vehicule.marque` n'est renseigné que sur 136/267 factures. En récupérant le libellé dans le texte (« marque … IMM »), on obtient **201 factures avec un libellé véhicule exploitable** : **Toyota 154** (76,6 % des libellés), Isuzu 16, Ford 9, Mitsubishi 5, JAC 3, Renault 2, camions non précisés 2, Pontiac/Hino/Mercedes/Suzuki 1 chacun, non déterminé 6, non renseigné 66.
- **Kilométrage** : 95 factures avec une valeur ; **51 exploitables** (2 à 312 190 km, médiane 59 081 km) et **44 corrompus** par concaténation de nombres (ex. 79 520 121 709 709 994 723 899 342 848).
- **Âge** : non renseigné dans les champs structurés. Un seul document (`RAPPORT D EXPERTISE VIHICULE ITD 26121.docx`) comporte un champ « Date 1ère MEC » — **vide**. Aucune année modèle exploitable.
- **Châssis** : 196 factures en ont un ; **type de véhicule** : 127 ; **carburant** : 18 seulement. Les champs sont donc très incomplets.
- 43 documents mentionnent une « prochaine vidange » en texte libre (ex. « PROCHAIN VIDANGE 34 253 KM ») : cette échéance n'est pas structurée dans `vehicule`.

### 5.2 Répartition par marque normalisée

| Marque normalisée | Nb factures | Part des 267 |
|---|---:|---:|
| TOYOTA | 154 | 57,7 % |
| NON RENSEIGNE | 66 | 24,7 % |
| ISUZU | 16 | 6,0 % |
| FORD | 9 | 3,4 % |
| NON DETERMINE | 6 | 2,2 % |
| MITSUBISHI | 5 | 1,9 % |
| JAC | 3 | 1,1 % |
| RENAULT | 2 | 0,7 % |
| CAMION (marque non precisee) | 2 | 0,7 % |
| PONTIAC | 1 | 0,4 % |
| HINO | 1 | 0,4 % |
| MERCEDES | 1 | 0,4 % |
| SUZUKI | 1 | 0,4 % |

*Règle de normalisation : Toyota regroupe TOYOTA, HILUX, LAND CRUISER/LC, PRADO, FORTUNER, RAV4, HIACE, COASTER, HARD TOP/HART TOP et « pick-up » (ces libellés sont des modèles/carrosseries Toyota dans l'archive) ; les libellés génériques « CAMION » restent à part.*

### 5.3 Véhicules les plus récurrents

| Immatriculation normalisée | Nb factures | CA brut | Client(s) | Marque(s) | Période |
|---|---:|---:|---|---|---|
| `LT184ME` | 13 | 2 960 514 | OLAM CAMEROUN SA (13) | ISUZU | 2025-04-01 → 2026-11-27 |
| `CE088OE` | 8 | 1 725 749 | SOLIDARITES INTERNATIONAL (8) | TOYOTA | 2026-05-20 → 2026-11-17 |
| `ITD26106` | 8 | 1 960 758 | UNHCR (5) ; CFAO MOBILITY CAMEROON (3) | TOYOTA | 2026-05-05 → 2026-09-25 |
| `CE580LQ` | 6 | 595 001 | ACMS (6) | TOYOTA | 2026-06-23 → 2026-09-09 |
| `ITD25390` | 6 | 4 713 450 | CFAO MOBILITY CAMEROON (3) ; UNHCR (3) | TOYOTA | 2026-02-16 → 2026-05-12 |
| `CE575LB` | 5 | 978 075 | FEICOM (5) | FORD | 2026-07-08 → 2026-10-13 |
| `ITD26119` | 5 | 939 571 | CFAO MOBILITY CAMEROON (3) ; UNHCR (2) | TOYOTA | 2026-05-19 → 2026-09-25 |
| `NO832BB` | 5 | 432 500 | ACTION CONTRE LA FAIM (4) ; FEICOM (1) | TOYOTA | 2026-09-21 → 2026-11-25 |
| `CE030PD` | 4 | 371 500 | ACTION CONTRE LA FAIM (4) | MITSUBISHI | 2026-09-18 → 2026-11-25 |
| `CE657KT` | 4 | 743 482 | JHPIEGO (4) | TOYOTA | 2026-06-27 → 2026-09-24 |
| `ITD061277` | 4 | 1 146 634 | CFAO MOBILITY CAMEROON (3) ; UNHCR (1) | TOYOTA | 2026-06-19 → 2026-07-01 |
| `UN618139` | 4 | 2 591 246 | UNHCR (3) ; CFAO MOBILITY CAMEROON (1) | RENAULT, CAMION (marque non precisee), MERCEDES | 2026-06-26 → 2026-08-10 |
| `028046` | 3 | 402 635 | CFAO MOBILITY CAMEROON (2) ; UNHCR (1) | TOYOTA | 2026-07-09 → 2026-07-09 |
| `028143` | 3 | 670 430 | UNHCR (2) ; CFAO MOBILITY CAMEROON (1) | TOYOTA | 2026-06-24 → 2026-06-24 |

**49 identifiants** apparaissent sur ≥ 2 factures. Les plus lourds en CA sont `ITD 25390` (4,71 M FCFA, CFAO + UNHCR), `LT 184 ME` (2,96 M, OLAM), `UN 618139` (2,59 M, UNHCR + CFAO), `ITD 26106` (1,96 M, UNHCR + CFAO) et `CE 088 OE` (1,73 M, SOLIDARITES).

**Plaques partagées entre clients** : `ITD 26106` (5 UNHCR + 3 CFAO), `ITD 25390` (3 CFAO + 3 UNHCR), `ITD 26119` (3 CFAO + 2 UNHCR), `UN 618139` (3 UNHCR + 1 CFAO), `NO 832BB` (4 ACF + 1 FEICOM). Ces recoupements confirment que le client payeur n'est pas toujours le même que le détenteur du véhicule : à modéliser comme **payeur / bénéficiaire / flotte**, pas comme un seul champ `client`.

### 5.4 Clients à flotte (≥ 2 immatriculations normalisées)

| Client | Véhicules | Factures | Immatriculations |
|---|---:|---:|---|
| CFAO MOBILITY CAMEROON | 28 | 54 | `028046`, `028143`, `028168`, `114CD26`, `114CD63`, `CH028166`, `CH028169`, `CH061277`… |
| UNHCR | 28 | 50 | `028046`, `028143`, `028168`, `114CD63`, `B14A052918`, `CH028169`, `ITD00002RC`, `ITD00003`… |
| ACTION CONTRE LA FAIM | 8 | 28 | `CE030PD`, `CE147PK`, `CE150PK`, `CE204KW`, `CE315NO`, `CE315XO`, `CE625KF`, `NO832BB` |
| OIM | 6 | 11 | `186CD03`, `186CD06`, `186CD10`, `AHJDK8CD800936170CD18610`, `JTEB71J407030735`, `LT5753S` |
| FEICOM | 4 | 12 | `CE231IG`, `CE529LB`, `CE575LB`, `NO832BB` |
| PERSONNEL CPS | 4 | 4 | `125CD26`, `AD844AX`, `EN428AR`, `LT338NW` |
| OLAM CAMEROUN SA | 3 | 15 | `186CD10`, `LT184ME`, `LT5753S` |
| ACMS | 3 | 8 | `CE577LQ`, `CE580LQ`, `CE937IJ` |
| OCHA | 3 | 4 | `186CD06`, `CD12577`, `CD12599` |
| PNUD | 3 | 4 | `CD12588`, `IT20731`, `IT24347` |
| GPT (SOLENER / CONSULGAL / LUXAN) | 3 | 3 | `078PD`, `CE081PD`, `GE016APCH` |
| SOLIDARITES INTERNATIONAL | 2 | 9 | `CE088OE`, `CE143P4` |
| PAM | 2 | 4 | `151CD36`, `151CD46` |
| CCA BANK | 2 | 3 | `CE543KL`, `CE926ML` |
| CLIENT NON IDENTIFIE | 2 | 3 | `649558`, `LT603MC` |
| FNE | 2 | 3 | `117PY`, `CE362HK` |
| SINOHYDRO CORPORATION LIMITED CAMEROON | 2 | 2 | `EN041AU`, `EN376AU` |
| PSRDREN | 2 | 2 | `CA1374E`, `CA2721E` |
| AFCOOT CANAL+ | 2 | 2 | `CE746NN`, `LT869LK` |
| CIMA | 2 | 2 | `651106`, `651168` |

**20 clients** ont au moins 2 immatriculations. Les deux plus grandes flottes sont **UNHCR (28 identifiants)** et **CFAO MOBILITY CAMEROON (28)** ; viennent ensuite ACF (8), OIM (6), FEICOM (4), PERSONNEL CPS (4), puis OLAM/OCHA/PNUD/ACMS (3 chacun).

---

## 6. Catalogue des prestations et pièces

Assiette : **1 429 lignes d'articles** (hors main-d'œuvre et hors lignes `TOTAL`), **66 390 086 FCFA**, **322 désignations normalisées**. Les quantités additionnées sont hétérogènes (litres, pièces, forfaits) : elles sont indicatives. Les prix unitaires sont les `pu` déclarés (avant remise) ou, à défaut, `total / quantité`.

### 6.1 Top 25 désignations normalisées

| # | Désignation normalisée | Famille | Occ. | Fact. | Qté décl. | Montant lignes (FCFA) | Part | PU min | PU méd. | PU max | Clients |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | PNEU | Pneumatiques | 18 | 14 | 72 | 7 058 913 | 10,63 % | 5 000 | 100 000 | 201 913 | 9 |
| 2 | HUILE MOTEUR | Vidange / entretien | 98 | 96 | 951 | 5 234 588 | 7,88 % | 3 000 | 5 500 | 15 000 | 24 |
| 3 | BATTERIE | Électricité / batterie / éclairage | 25 | 21 | 27 | 3 266 555 | 4,92 % | 3 265 | 92 750 | 408 561 | 10 |
| 4 | PLAQUETTES DE FREIN AVANT | Freins | 30 | 30 | 30 | 2 567 777 | 3,87 % | 25 000 | 70 000 | 190 000 | 15 |
| 5 | FILTRE A GASOIL | Vidange / entretien | 84 | 84 | 85 | 2 137 014 | 3,22 % | 15 000 | 26 000 | 48 500 | 21 |
| 6 | SILENT BLOC BRAS AVANT | Suspension / direction / train roulant | 25 | 22 | 100 | 1 996 076 | 3,01 % | 15 000 | 20 000 | 39 025 | 9 |
| 7 | FILTRE A HUILE | Vidange / entretien | 96 | 94 | 97 | 1 840 972 | 2,77 % | 10 000 | 21 200 | 38 000 | 23 |
| 8 | PARE-BRISE | Vitrage / visibilité | 9 | 9 | 9 | 1 737 565 | 2,62 % | 43 226 | 120 000 | 534 339 | 8 |
| 9 | NECESSAIRE BOL | Suspension / direction / train roulant | 29 | 29 | 58 | 1 696 816 | 2,56 % | 34 210 | 34 210 | 34 210 | 3 |
| 10 | ROULEMENT BOL | Suspension / direction / train roulant | 13 | 13 | 52 | 1 554 388 | 2,34 % | 30 000 | 34 647 | 34 647 | 3 |
| 11 | MOTEUR COMPLET STDL 200 | Moteur / transmission / embrayage | 1 | 1 | 1 | 1 400 000 | 2,11 % | 1 400 000 | 1 400 000 | 1 400 000 | 1 |
| 12 | AMORTISSEUR AVANT | Suspension / direction / train roulant | 12 | 12 | 22 | 1 276 352 | 1,92 % | 10 000 | 65 000 | 65 000 | 6 |
| 13 | ECLAIRAGE | Électricité / batterie / éclairage | 15 | 14 | 29 | 1 225 582 | 1,85 % | 500 | 42 500 | 238 158 | 10 |
| 14 | ROULEMENT (AUTRE) | Suspension / direction / train roulant | 14 | 10 | 31 | 1 186 519 | 1,79 % | 15 000 | 53 860 | 72 000 | 6 |
| 15 | ROULEMENT DE PIVOT | Suspension / direction / train roulant | 9 | 9 | 36 | 1 060 200 | 1,60 % | 34 647 | 34 647 | 34 647 | 2 |
| 16 | DISQUE DE FREIN | Freins | 5 | 5 | 9 | 960 374 | 1,45 % | 35 000 | 94 690 | 161 247 | 4 |
| 17 | PLAQUE DE DESEMBOURBEMENT SYNTETIQUE | Divers / consommables | 1 | 1 | 6 | 945 000 | 1,42 % | 157 500 | 157 500 | 157 500 | 1 |
| 18 | GARNITURES DE FREIN ARRIERE | Freins | 11 | 11 | 11 | 904 883 | 1,36 % | 65 000 | 70 000 | 115 413 | 8 |
| 19 | FILTRE A AIR | Vidange / entretien | 26 | 26 | 26 | 895 900 | 1,35 % | 18 000 | 32 469 | 80 765 | 13 |
| 20 | VITRAGE / ESSUIE-GLACE | Vitrage / visibilité | 27 | 19 | 30 | 867 858 | 1,31 % | 5 000 | 15 000 | 180 000 | 14 |
| 21 | PLATEAU D'EMBRAYAGE | Moteur / transmission / embrayage | 5 | 5 | 5 | 854 353 | 1,29 % | 65 000 | 265 825 | 265 825 | 5 |
| 22 | AMORTISSEUR ARRIERE | Suspension / direction / train roulant | 9 | 9 | 18 | 800 223 | 1,21 % | 45 000 | 52 950 | 67 709 | 5 |
| 23 | POMPE A INJECTION | Moteur / transmission / embrayage | 1 | 1 | 1 | 800 000 | 1,20 % | 800 000 | 800 000 | 800 000 | 1 |
| 24 | GRAISSE | Vidange / entretien | 98 | 96 | 116 | 780 721 | 1,18 % | 2 000 | 6 000 | 34 210 | 27 |
| 25 | TETE DE LA POMPE D INJECTION | Moteur / transmission / embrayage | 2 | 2 | 2 | 700 000 | 1,05 % | 350 000 | 350 000 | 350 000 | 2 |

**Lecture et clients principaux des 10 premières désignations :**

- **PNEU** — 18 lignes / 14 factures / 7 058 913 FCFA ; 9 clients, dont ACTION CONTRE LA FAIM (8), DAKAWA EPOUSE MOSSA GERMAINE (2), ACMS (2). Variantes : `PNEU 205/16 PICK UP` (3) ; `PNEU DE SECOURS` (1) ; `COUVRE PNEU` (1).
- **HUILE MOTEUR** — 98 lignes / 96 factures / 5 234 588 FCFA ; 24 clients, dont CFAO MOBILITY CAMEROON (36), ACTION CONTRE LA FAIM (13), OLAM CAMEROUN SA (7). Variantes : `HUILE MOTEUR` (42) ; `HUILE DE MOTEUR` (38) ; `HUILE MOTEUR 15W40` (4).
- **BATTERIE** — 25 lignes / 21 factures / 3 266 555 FCFA ; 10 clients, dont CFAO MOBILITY CAMEROON (8), UNHCR (4), ACTION CONTRE LA FAIM (3). Variantes : `BATTERIE` (7) ; `BATTERIE(RENAULT TRUCKS) 12V 185 AH` (2) ; `COSSE BATTERIE +PL` (2).
- **PLAQUETTES DE FREIN AVANT** — 30 lignes / 30 factures / 2 567 777 FCFA ; 15 clients, dont CFAO MOBILITY CAMEROON (9), OLAM CAMEROUN SA (5), OIM (2). Variantes : `JEU DE PLAQUETTE DE FREIN AV` (7) ; `JEU PLAQUETTE DE FREIN AV` (5) ; `PLAQUETTE DE FREIN AV` (4).
- **FILTRE A GASOIL** — 84 lignes / 84 factures / 2 137 014 FCFA ; 21 clients, dont CFAO MOBILITY CAMEROON (32), ACTION CONTRE LA FAIM (12), OLAM CAMEROUN SA (7). Variantes : `FILTRE A GAZOIL` (64) ; `FILTRE A CARBURANT` (15) ; `FILTRE A CARBURANT (GAZOIL)` (2).
- **SILENT BLOC BRAS AVANT** — 25 lignes / 22 factures / 1 996 076 FCFA ; 9 clients, dont UNHCR (10), FEICOM (6), SOLIDARITES INTERNATIONAL (2). Variantes : `SILENT BLOC BRAS AV` (19) ; `SILENT BLOC BRAS AV HAUT` (3) ; `SILENT BLOC BRAS AV BAS` (3).
- **FILTRE A HUILE** — 96 lignes / 94 factures / 1 840 972 FCFA ; 23 clients, dont CFAO MOBILITY CAMEROON (36), ACTION CONTRE LA FAIM (13), UNHCR (7). Variantes : `FILTRE A HUILE` (84) ; `FILTRE A HUILE D'ORIGINE` (9) ; `FILTRE A HUILE.` (1).
- **PARE-BRISE** — 9 lignes / 9 factures / 1 737 565 FCFA ; 8 clients, dont SINOHYDRO CORPORATION LIMITED CAMEROON (2), DAKAWA EPOUSE MOSSA GERMAINE (1), OCHA (1). Variantes : `PARE BRISE` (7) ; `COLLE PARE BRISE` (1) ; `Pare-brise` (1).
- **NECESSAIRE BOL** — 29 lignes / 29 factures / 1 696 816 FCFA ; 3 clients, dont UNHCR (22), CFAO MOBILITY CAMEROON (6), PNUD (1). Variantes : `NECESSAIRE BOL` (29).
- **ROULEMENT BOL** — 13 lignes / 13 factures / 1 554 388 FCFA ; 3 clients, dont UNHCR (7), CFAO MOBILITY CAMEROON (4), PNUD (2). Variantes : `ROULEMENT BOL` (13).

Le top 25 (sur 322 désignations) concentre **43 748 629 FCFA**, soit **65,9 % du montant des lignes d'articles** : le catalogue utile est très concentré. Le CSV `catalogue_prestations.csv` contient les 322 lignes, les prix min/médian/max et les variantes brutes.

### 6.2 Familles de prestations / pièces

| Famille | Montant lignes (FCFA) | Part | Lignes | Factures | Clients |
|---|---:|---:|---:|---:|---:|
| Suspension / direction / train roulant | 15 237 805 | 22,95 % | 256 | 73 | 22 |
| Vidange / entretien | 14 149 543 | 21,31 % | 645 | 140 | 31 |
| Pneumatiques | 7 062 913 | 10,64 % | 20 | 14 | 9 |
| Moteur / transmission / embrayage | 6 293 435 | 9,48 % | 45 | 23 | 14 |
| Freins | 6 246 597 | 9,41 % | 91 | 52 | 21 |
| Divers / consommables | 6 133 454 | 9,24 % | 142 | 66 | 35 |
| Électricité / batterie / éclairage | 5 462 533 | 8,23 % | 73 | 56 | 21 |
| Tôlerie / peinture / carrosserie | 2 772 234 | 4,18 % | 91 | 19 | 16 |
| Vitrage / visibilité | 2 605 423 | 3,92 % | 36 | 25 | 17 |
| Climatisation | 431 149 | 0,65 % | 31 | 25 | 13 |
| Forfaits | 95 000 | 0,14 % | 1 | 1 | 1 |

Trois pôles dominent : **suspension / direction / train roulant (22,95 %)**, **vidange / entretien (21,31 %)** et **pneumatiques (10,64 %)**. Le moteur/transmission (9,48 %), les freins (9,41 %) et l'électricité (8,23 %) suivent. La tôlerie/peinture ne pèse que 4,18 % du montant des lignes, alors qu'elle est très visible dans les grosses factures ponctuelles (TPGM 258 000, CCA 340 000, FONDATION 2,38 M…). La climatisation (0,65 %) est sous-représentée car de nombreux filtres à pollen et courroies de clim sont classés en entretien/moteur.

### 6.3 Forfaits et niveaux de maintenance A / B / C

#### Ce que dit `FINANCIER.docx`

Le document `FACTURE\FACT PARTICULIERS\FINANCIER.docx` porte le titre **« Niveau de maintenance A, B et C »** et une liste de **27 lignes** (filtres, huiles, amortisseurs, plaquettes, batteries, courroies) avec référence et coût unitaire, plus une ligne **« Intervention/Année (main d'œuvre sans pièces de rechange) — 10 000 FCFA »**. **Aucune ligne n'est affectée à A, B ou C** : le document est un catalogue de pièces, pas une grille de forfaits. La correspondance A/B/C est donc **à confirmer** et n'a pas été inventée.

Extraits (liste complète dans `analysis_summary.json` → `catalogue.forfaits_abc.lignes`) :

| Désignation | Référence | Coût unitaire |
|---|---|---:|
| Filtre à huile | 901530002 | 21 200 |
| Filtre à huile | 9091520005 | 13 532 |
| Filtre à air | 1780111130 | 25 583 |
| Filtre à air | 1780161030 | 52 547 |
| Filtre à gaz oïl | 2339051070 | 27 083 |
| L'huile de vidange | 7000KM 15W40 | 5 500 |
| Huile pont AV. et AR. | 80W40 | 9 233 |
| Huile de boîtes de vitesse | // | 7 200 |
| GRAISSE | SUJ08WBG00 | 6 000 |
| Intervention/Année (main d’œuvre sans pièces de rechange) | — | 10 000 |
| Filtre à gazoil Toyota Land Cruiser | 233900L070 | 30 083 |
| Filtre à gazoil Toyota Toyota Hilux | 2339051070 | 22 991 |
| Amortisseur AV Toyota land cruiser | 4851169676 | 46 649 |
| Amortisseur AR Toyota land cruiser | 4853169885 | 45 649 |
| Amortisseur AV Toyota Toyota Hilux | 485108Z207 | 94 690 |
| Amortisseur AR Toyota Toyota Hilux | 4854109320 | 83 158 |
| roulement bol | — | 34 647 |
| plaquette de frein avant | 446560220 | 90 513 |
| plaquette de frein avant | 446560320 | 70 000 |
| plaquette de frein arrière/ | 446660140 | 62 000 |
| BATTERIE C-WORKS 12V75A | 12V75A | 80 356 |
| BATTERIE BOCH 12V95A | BOCH 12V95A | 136 077 |
| COURROIE ALTERNATEUR | 9091602452 | 26500 |
| COURROIE CLIMATISATION | 8846952010 | 10200 |

#### Forfaits A/B/C réellement observés dans les factures

| Forfait | Nb factures | Montants observés (FCFA × nb) |
|---|---:|---|
| SERVICE A | 26 | 161 353 × 9 ; 180 214 × 3 ; 154 885 × 3 ; 152 131 × 2 ; 150 005 × 1 ; 167 748 × 1 ; 16 541 × 1 ; 198 831 × 1 ; 363 347 × 1 ; 288 864 × 1 |
| SERVICE B | 13 | 215 171 × 3 ; 439 980 × 2 ; 315 996 × 1 ; 266 179 × 1 ; 216 786 × 1 ; 198 596 × 1 ; 176 813 × 1 ; 191 396 × 1 ; 134 744 × 1 ; 112 194 × 1 |
| SERVICE C | 1 | 286 343 × 1 |

**Reconstitution des compositions observées** (à partir des factures, pas de `FINANCIER.docx`) :

- **SERVICE A** — 26 factures. Base observée à **161 353 FCFA** (9 factures) : HUILE MOTEUR 60 775 + FILTRE À HUILE 22 596 + FILTRE À GASOIL 28 688 + GRAISSE 5 100 + LIQUIDE LAVE-GLACE 3 077 + LIQUIDE DE REFROIDISSEMENT 6 117 + MAIN D'ŒUVRE 35 000. Variantes de prix : 152 131 (2), 154 885 (3), 152 913 (1) ; les autres factures « SERVICE A » ajoutent des prestations (freins, vidange pont, courroies, batterie) et atteignent 180 214, 198 831, 288 864 ou 363 347 FCFA.
- **SERVICE B** — 13 factures. Base observée à **215 171 FCFA** (3 factures) = SERVICE A avec FILTRE À POLLEN 23 544 + FILTRE À AIR 27 598, gasoil à 26 364, main-d'œuvre 40 000. Variantes : 216 786, 198 596, 191 396, 176 813, 266 179 ; avec freins : 439 980 (2). Deux factures hors CFAO (GROUPEMENT AE 134 744 ; MISSION DU CONTRÔLE 112 194) ne comportent ni filtre à air ni filtre à pollen : **le libellé « SERVICE B » n'est pas normalisé d'un client à l'autre**.
- **SERVICE C** — 1 seule facture (HYSACAM 286 343 FCFA TTC) : HT 240 120 = HUILE MOTEUR 44 000 + FILTRE À HUILE 13 925 + FILTRE À GASOIL 29 243 + GRAISSE 6 000 + LAVE-GLACE 3 077 + REFROIDISSEMENT 6 117 + FILTRE À POLLEN 62 375 + FILTRE À AIR 40 383 + MAIN D'ŒUVRE 35 000 ; TVA 19,25 % = 46 223. C'est le seul exemple de niveau C : **à confirmer**.
- **Autres forfaits** : FORFAIT VIDANGE 50 000 ; FORFAIT PLAQUETTES ET CLIM 134 000 ; FORFAIT CLIM 25 000 ; FORFAIT PEINTURE 168 000 ; FORFAIT MÉCANIQUE 90 000 ; FORFAIT remorquage 95 000.

**Conclusion forfaits** : les niveaux A/B/C ne sont ni documentés dans `FINANCIER.docx` ni homogènes dans les factures. Pour automatiser, il faut un référentiel de forfaits explicite (composition, pièces incluses, main-d'œuvre, TVA, période de validité, variantes par modèle) ; les montants ci-dessus peuvent servir de base de discussion, pas de vérité contractuelle.

---

## 7. Anomalies et qualité des données

Les chiffres ci-dessous sont tous reproductibles depuis `analysis_summary.json` → `anomalies`. Les `archiveId` sont ceux de `invoices_final.json` ; les chemins sont ceux de l'archive.

### 7.1 Doublons : de 361 à 267, puis 6 lignes résiduelles

- **361 documents candidats → 267 factures uniques** : 94 copies fusionnées (45 factures à 2 sources, 20 à 3, 3 à 4 ; 68 factures multi-sources). La ventilation des `sourceFiles` est : 199 factures à 1 source, 45 à 2, 20 à 3, 3 à 4.
- **6 lignes de doublons résiduels quasi certains** (même véhicule, mêmes lignes, même montant, même numéro ou même nom de fichier ; le triple OLAM mélange les statuts proforma) subsistent :

| Groupe | archiveId | Client | Montant (FCFA) | Indice |
|---|---|---|---:|---|
| HIST-FAC-0030… | HIST-FAC-0030, HIST-FAC-0050 | UNHCR | 375 706 | meme vehicule, memes lignes, meme nom de fichier FATURE N°0111 |
| HIST-FAC-0015… | HIST-FAC-0015, HIST-FAC-0016 | OCHA / OIM | 316 550 | meme numero 0011/CPS/2025, meme date, meme vehicule 186CD06, memes lignes; client divergent |
| HIST-FAC-0193… | HIST-FAC-0193, HIST-FAC-0259 | ACTION CONTRE LA FAIM | 115 000 | meme numero 0103/ACF/CPS/1026, memes lignes; l'un sans date |
| HIST-FAC-0226… | HIST-FAC-0226, HIST-FAC-0238 | ACTION CONTRE LA FAIM | 103 000 | meme vehicule CE 030PD, memes lignes, deux proformas |
| HIST-FAC-0001… | HIST-FAC-0001, HIST-FAC-0047, HIST-FAC-0266 | OLAM / OIM | 713 300 | meme vehicule 186CD10, memes lignes; 3 numeros/clients et 3 montants errones a 2 054 900 |

Soit **6 lignes en trop** et **2 336 856 FCFA**. Après retrait : **74 400 521 FCFA sur 261 factures**. Choix retenus : conserver `0001` (OLAM), `0016` (OIM, plutôt que `0015` OCHA), `0030`, `0193`, `0226` ; retirer `0047`, `0266`, `0050`, `0015`, `0259`, `0238`.

- **4 paires proforma/facture probables** (statut proforma différent, dates différentes) : à **lier** dans le futur modèle, pas à fusionner sans revue :

| Paire | Client | Montant (FCFA) |
|---|---|---:|
| HIST-FAC-0011 / HIST-FAC-0027 | UNHCR | 1 206 072 |
| HIST-FAC-0013 / HIST-FAC-0043 | UNHCR | 60 000 |
| HIST-FAC-0014 / HIST-FAC-0023 | CFAO MOBILITY CAMEROON | 439 980 |
| HIST-FAC-0176 / HIST-FAC-0258 | ACTION CONTRE LA FAIM | 84 500 |

- **3 paires même numéro / lignes différentes** : `0035`/`0036` (215 171, même date, lignes différentes), `0012`/`0037` (489 059 vs 538 299), `0038`/`0055` (101 239 vs 150 479). Numéro réutilisé ou copie partielle : à trancher au cas par cas.
- **Le volume 376 du brief n'est pas retrouvé** : `invoices_selected.json` contient 361 documents, `invoices_canon.json` 281, `invoices_final.json` 267. L'écart de 15 documents doit être confirmé par le commanditaire.

### 7.2 Montants : ce qui est cohérent, ce qui ne l'est pas

#### Comment `amount` se rattache aux lignes

| Base de rattachement | Nb factures | Part |
|---|---:|---:|
| `amount` = somme des lignes d'articles + main-d'œuvre (±1 FCFA) | 200 | 74,9 % |
| `amount` = un total imprimé (net à payer, TTC, total, HT) | 62 | 23,2 % |
| `amount` non justifié par un calcul ou un total | 5 | 1,9 % |

Détail des 62 totaux imprimés : `netAPayer` × 39 ; `montantTotal+netAPayer` × 7 ; `montantHT+montantTotal+netAPayer` × 5 ; `montantHT+netAPayer` × 1 ; `montantTotal` × 4 ; `montantTTC` × 6. Le champ `amount` n'est donc **pas un montant TTC homogène** : selon les cas, il inclut ou exclut TVA, AIR, IR et remises. C'est le principal frein à une comparaison stricte des paniers et des CA.

#### Les 5 montants non justifiés

| archiveId | Client | `amount` | Somme lignes + MO | Explication |
|---|---|---:|---:|---|
| HIST-FAC-0001 | OLAM CAMEROUN SA | 2 054 900 | 713 300 | lignes TOTAL PIECE (628 300) + TOTAL GENERAL (713 300) + main-d'œuvre (85 000) = 2 054 900 au lieu de 713 300 |
| HIST-FAC-0015 | OCHA | 316 550 | 319 550 | montant correct (30 000 + 286 550) ; champ `netAPayer` corrompu par concaténation (`30000286550316550`) |
| HIST-FAC-0016 | OIM | 316 550 | 319 550 | montant correct (30 000 + 286 550) ; champ `netAPayer` corrompu par concaténation (`30000286550316550`) |
| HIST-FAC-0047 | OIM | 2 054 900 | 713 300 | lignes TOTAL PIECE (628 300) + TOTAL GENERAL (713 300) + main-d'œuvre (85 000) = 2 054 900 au lieu de 713 300 |
| HIST-FAC-0266 | OIM | 2 054 900 | 713 300 | lignes TOTAL PIECE (628 300) + TOTAL GENERAL (713 300) + main-d'œuvre (85 000) = 2 054 900 au lieu de 713 300 |

L'erreur OLAM est **certaine** : 2 054 900 = 628 300 + 628 300 + 713 300 + 85 000. Les trois copies (`0001`, `0047`, `0266`) portent le même défaut. Correction : **−4 024 800 FCFA** ; total corrigé **76 737 377 FCFA**.

#### 14 champs de totaux corrompus

| Champ | Nb valeurs > 10 M | Exemples |
|---|---:|---|
| `montantAIR` | 6 | HIST-FAC-0003 : 135000350005 ; HIST-FAC-0104 : 13500035000 ; HIST-FAC-0166 : 13272432724 |
| `netAPayer` | 8 | HIST-FAC-0015 : 30000286550316550 ; HIST-FAC-0016 : 30000286550316550 ; HIST-FAC-0017 : 30000266210296210 |

Conséquence : il est **impossible de sommer** `montantAIR`, `netAPayer`, ni de calculer un CA TTC ou un total de retenues à partir de ces champs. Les taux doivent être relus dans le texte/XML ; les montants de taxe valides restent parcellaires (`montantTVA` 18 valeurs, `montantIR` 11, `montantAIR` 58 exploitables sur 64).

#### 7 montants absents du texte compact (1 639 273 FCFA) — à vérifier

16 montants ne se retrouvent pas dans `text`. 3 sont les OLAM erronés ; 6 se recomposent par les lignes (`0034`, `0098`, `0162`, `0214`, `0230`, `0249`) ; **7 restent à vérifier** :

| archiveId | Client | `amount` | Ce que dit le document |
|---|---|---:|---|
| HIST-FAC-0035 | CFAO MOBILITY CAMEROON | 215 171 | aucun total dans le texte ; lignes = 103 937 ; même n° 014, même date et même montant que 0036 qui a 9 lignes → reprise incomplète probable |
| HIST-FAC-0096 | CFAO MOBILITY CAMEROON | 355 515 | XML : Net à payer 355 515 ET 293 126 ; texte : HT 293 126, net 291 567 → deux nets contradictoires dans le même fichier |
| HIST-FAC-0097 | CFAO MOBILITY CAMEROON | 282 410 | XML : 282 410 ET 231 822 ; texte : HT 231 822, IR 5 210 → contradiction interne |
| HIST-FAC-0102 | CFAO MOBILITY CAMEROON | 453 150 | XML : 453 150 ; texte : HT 380 000, IR 8 360, net 371 640 ; proforma 0078 : 380 000 → contradiction interne |
| HIST-FAC-0107 | CFAO MOBILITY CAMEROON | 180 214 | montant total imprimé 182 968 ; `amount` 180 214 (net) ; écart 2 754 non expliqué |
| HIST-FAC-0136 | CFAO MOBILITY CAMEROON | 108 803 | XML : 108 803 ET 91 239 ; texte : HT 91 239, IR 2 007 → contradiction interne |
| HIST-FAC-0192 | SOLIDARITES INTERNATIONAL | 44 010 | texte : HT 46 500, ligne MO 5 000, AIR 1 023, total 45 477 ; `amount` 44 010 introuvable dans le texte |

À noter : sur les **121 factures** dont le XML contient un « Net à payer : XAF … » lisible, **le montant est égal à `amount` dans 121/121 cas**. Les 7 cas ci-dessus ne sont donc pas des inventions du parseur : ce sont des **contradictions internes aux documents** (plusieurs versions/nets dans le même fichier). Le cas `HIST-FAC-0229` (SOLIDARITES) est l'inverse : le texte et `amount` disent 9 780, un autre bloc XML dit 78 240 ; le montant retenu 9 780 est cohérent avec « NEUF MILLE SEPT CENT QUATRE VINGT FRANCS CFA ». À trancher.

#### Écarts d'arithmétique interne aux documents (exemples)

| archiveId | Client | Montant retenu | Somme lignes + MO | Explication |
|---|---|---:|---:|---|
| HIST-FAC-0125 | TPGM | 258 000 | 516 000 | détail + forfaits peinture/mécanique présentés deux fois ; le total imprimé 258 000 est retenu |
| HIST-FAC-0265 | GMC ASSURANCE | 160 000 | 370 000 | net = total 210 000 − franchise 50 000 ; cohérent |
| HIST-FAC-0079 | CFAO | 184 000 | 358 000 | détail et forfaits vidange/plaquettes comptés deux fois dans la table |
| HIST-FAC-0033 / 0036 | CFAO | 215 171 | 575 171 | main-d'œuvre saisie « 40 0000 » (400 000) au lieu de 40 000 ; le montant 215 171 est cohérent avec 40 000 |
| HIST-FAC-0245 | CCA BANK | 340 000 | 390 000 | écart de 50 000 non expliqué dans le document |
| HIST-FAC-0112 | CFAO | 122 083 | 137 083 | écart de 15 000 non expliqué |
| HIST-FAC-0211 | CICR | 2 996 000 | 2 946 000 | 9 sous-totaux TOTAL (2 996 000) vs somme des articles (2 946 000) : écart de 50 000 dans l'offre |
| HIST-FAC-0188 | FNE | 110 000 | 137 493 | le net à payer 110 000 = lignes 100 000 + MO 10 000 ; le champ `mainOeuvre` 37 493 et le HT imprimé 147 493 sont incohérents |
| HIST-FAC-0209 | FEICOM | 942 974 | 997 856 | net = HT − AIR (54 882) ; TTC imprimé = HT + TVA + AIR = 1 244 825 |
| HIST-FAC-0183 | UNHCR (classé CFAO) | 306 012 | 312 896 | net = HT − IR 2,2 % (6 884) |

**Conclusion montants** : le total brut de 80 762 177 FCFA est la somme de montants qui suivent majoritairement un total imprimé ; il n'est pas « faux » dans son principe, mais il **mélange des assiettes fiscales** et contient 4 024 800 FCFA de double comptage avéré. Pour un pilotage fiable : publier les trois assiettes (brut / corrigé / retenu estimé) et corriger le parseur.

### 7.3 Dates

- **16 factures sans date** (6,0 %) : ACF 8, FEICOM 4, OIM 2, CNPS 1, GMC ASSURANCE 1. Détail :

| archiveId | Client | Montant | Numéro |
|---|---|---:|---|
| HIST-FAC-0252 | ACTION CONTRE LA FAIM | 1 000 000 | 001/ACF/CPS/1126 |
| HIST-FAC-0253 | ACTION CONTRE LA FAIM | 500 000 | 001/ACF/CPS/1126 |
| HIST-FAC-0254 | ACTION CONTRE LA FAIM | 84 000 | 0026/ACF/CPS/1126 |
| HIST-FAC-0255 | ACTION CONTRE LA FAIM | 1 250 000 | 007/ACF/CPS/526 |
| HIST-FAC-0256 | ACTION CONTRE LA FAIM | 1 200 000 | 0077/ACF/CPS/526 |
| HIST-FAC-0257 | ACTION CONTRE LA FAIM | 500 000 | 0088/ACF/CPS/526 |
| HIST-FAC-0258 | ACTION CONTRE LA FAIM | 84 500 | 0099/ACF/CPS/526 |
| HIST-FAC-0259 | ACTION CONTRE LA FAIM | 115 000 | 0103/ACF/CPS/1026 |
| HIST-FAC-0260 | CNPS | 625 018 | 001/CPS/826 |
| HIST-FAC-0261 | FEICOM | 213 570 | 00100/CPS/626 |
| HIST-FAC-0262 | FEICOM | 166 320 | 00111/CPS/626 |
| HIST-FAC-0263 | FEICOM | 18 900 | 0015/CPS/526 |
| HIST-FAC-0264 | FEICOM | 84 500 | 0099/CPS/526 |
| HIST-FAC-0265 | GMC ASSURANCE | 160 000 | 001/CPS/26 |
| HIST-FAC-0266 | OIM | 2 054 900 | 2500100/OIM/CPS/2025 |
| HIST-FAC-0267 | OIM | 132 000 | 251477/OIM/CPS/2025 |

- **118 factures** ont plus d'une date distincte dans `dates[]` ; **43** ont une date antérieure à `dates[0]` (souvent date de BL, de devis ou d'une autre pièce). La date de référence retenue est `dates[0]` ; elle n'est pas toujours la date d'entrée/sortie du véhicule (ces dates sont dans le XML pour 123/100 factures).
- **4 factures hors 2026** : `HIST-FAC-0001` (OLAM, 2024-04-19), `0002` (OLAM, 2025-04-01), `0003` (AFCOOT, 2025-05-14), `0004` (OLAM, 2025-12-09). Elles représentent 2 414 634 FCFA ; à confirmer (exercices antérieurs ou dates de proforma).
- Le pic d'activité est **mai 2026** (51 factures, 17 384 768 FCFA) ; juin 39 (10 379 884), juillet 43 (10 093 829). Les mois de février–avril 2026 sont très faibles (6 factures, 3,03 M).

### 7.4 Numérotation

- **265/267** factures ont un numéro ; **2 sans numéro** : `HIST-FAC-0080` (CLIENT NON IDENTIFIE, 472 500) et `HIST-FAC-0211` (CICR, offre 2 996 000).
- **204 numéros distincts** pour 265 factures : **36 numéros sont réutilisés sur 97 factures**. Le plus utilisé, `001/CPS/26`, couvre **14 clients** ; `001/CPS/826` en couvre 9 et `001/CPS/926` 7. Détail :

| Numéro normalisé | Nb | Clients (extrait) |
|---|---:|---|
| `001CPS26` | 14 | CABTAL, CICR, CLIENT NON IDENTIFIE, COLLEGE PROTESTANT DU NORD, COOPERATION CAMEROUN-TCHAD, DELEGATION (MME LE DELEGUE) |
| `001CPS826` | 9 | CNPS, DRC, HYSACAM, RAZEL, SCTB, SURETE NATIONALE |
| `001CPS926` | 7 | CICR, CIMA, FONDATION BETHLEEM, FONDS REGIONAL, PSRDREN, WORLD SERVICE |
| `001CPS726` | 3 | CLIENT NON IDENTIFIE, NESTLE, PROLOG |
| `0001CPS626` | 2 | AFCOOT CANAL+ |
| `0022UNHCRCPS526` | 2 | UNHCR |
| `0044UNHCRCPS526` | 2 | UNHCR |
| `0066UNHCRCPS52026` | 2 | UNHCR |

- **Formats hétérogènes** : `NNNN/CLIENT/CPS/MYY` (CFAO, UNHCR, ACF, OLAM), `NNN/CPS/26`, `NNN/CPS/926`, `NNN/ACMS/CPS/NN`, `250010:/CPS/2023`, `00&/CPS/1126`, `042.2/CFAO/CPS/726`. Le segment client est absent des numéros `001/CPS/…` : c'est la cause principale des collisions.
- **Réutilisation légitime ou non** : `018/UNHCR/CPS/526` = 312 896 (proforma `0039`) et 306 012 (facture nette d'IR `0183`, classée CFAO) ; `025/UNHCR/CPS/626` = 380 000 (`0078`) et 453 150 (`0102`, classée CFAO) ; `024` = 231 822 (`0077`) et 282 410 (`0097`) ; `028` = 68 157 (`0091`) et 108 803 (`0136`). Tantôt proforma→facture, tantôt deux dossiers distincts : **un numéro ne suffit pas à identifier une facture**.

### 7.5 Véhicules et champs incomplets

| Champ | Renseigné sur | Manquant / corrompu | Conséquence |
|---|---:|---|---|
| Date | 251/267 | 16 sans date ; 118 multi-dates ; 43 `dates[0]` ≠ min | pas de série temporelle propre sans règle |
| Numéro | 265/267 | 2 sans numéro ; 36 réutilisés / 97 | pas de clé métier unique |
| Immatriculation | 233/267 | 34 sans (40 après nettoyage) ; 3 valeurs vides ; variantes | suivi véhicule incomplet |
| Marque | 136/267 | 131 vides, 65 récupérés par texte ; 6 non déterminés | analyse marque partielle |
| Kilométrage | 95/267 | 44 corrompus / 95 | âge/échéance impossibles |
| Châssis | 196/267 | 71 vides ; longueurs 6 à 40 | rapprochement VIN à normaliser |
| Type de véhicule | 127/267 | 140 vides | segmentation modèle limitée |
| Carburant | 18/267 | 249 vides | — |
| `objet` | 251/267 | 16 vides | — |
| `ficheTravail` | 53/267 | dont 31 n° de fiche dans le XML ; 94 mentions de champ | fiche de travail non structurée |
| `bc` | 12/267 | 10 mentions XML, valeurs souvent vides | BC non exploitable en masse |
| `hasBL` / `blItems` | 144 / 139 | 767 lignes BL | pas de clé BL↔facture |

**Valeurs d'immatriculation manifestement non exploitables** : `CE`, `TYPE DE VÉHICULE : HARD TOP`, `DOIT A : FONDATION BETHLEEM` ; **valeurs douteuses** : `AHJDK8CD800936170 CD 18610` (châssis + plaque), `JTEB71J407030735` (ressemble à un châssis), `ITD 26106 / ITD 00188 / ITD 00192` (trois plaques dans un champ), `CE 625KF MOBILE 3 CH`, `EN 730 AS DOIT A : FONDS REGIONAL`. Après nettoyage : **115 identifiants** ; il reste des doublons probables `ITD 00003` / `ITD 00003RC` et `186CD06` / `186 CD 0 6`.

**Kilométrages corrompus** : 44 valeurs dépassent 500 000 km (ex. `HIST-FAC-0007` : 79 520 121 709 709 994 723 899 342 848) ; elles concatènent plusieurs nombres du document. Les 51 valeurs plausibles vont de **2 à 312 190 km**, médiane **59 081 km**. Aucun âge ni année modèle n'est disponible ; 43 documents mentionnent une prochaine vidange en texte libre.

### 7.6 Identification client, fiscalité, proformas, remises

- **54 clients canoniques, 79 libellés bruts.** Les cas qui demandent un arbitrage : `CLIENT NON IDENTIFIE` (3 factures, 611 500 FCFA), `TOLERIE PEINTURE` (1 facture, 172 500 — libellé d'activité, pas une raison sociale), `FEICOM — CHEF D'AGENCE` (143 000 — alias probable de FEICOM), `UNDSS (PNUD)` (500 500 — entité distincte ou rattachée ?), `PERSONNEL CPS` (286 000 — interne), `CRM`, `DRC`, `PSRDREN`, `SCTB`, `TPGM`, `CIMA`, `LABORES GAROUA`, `PROLOG`, `WORLD SERVICE` (acronymes/entités à confirmer).
- **Attributions croisées** : 12 factures classées CFAO sont dans le dossier `FACT UNHCR` (dont 8 portent IR 2,2 % ; 9 factures CFAO avec IR au total) ; 5 ont un libellé XML UNHCR (PC/INTERSOS) ; `0015` OCHA et `0016` OIM sont le même document ; `0001` OLAM et `0047`/`0266` OIM sont la même facture OLAM. Le client payeur n'est pas toujours le client du dossier : **prévoir payeur / bénéficiaire / flotte**.
- **Fiscalité observée (mentions textuelles, doublons inclus)** : TVA 19,25 % : 17 factures ; TVA 2,2 % : 1 ; AIR 5,5 % : 107 ; AIR 2,2 % : 37 ; IR 2,2 % : 9 ; IR 5,5 % : 2 ; **115 factures sans aucun marqueur**. Les formules ne sont pas homogènes :
  - FEICOM : `NET À PERCEVOIR = HT − AIR` (997 856 − 54 882 = 942 974) et `MONTANT TTC = HT + TVA + AIR` (1 244 825) ;
  - UNHCR : `NET À PAYER = HT − IR 2,2 %` (312 896 − 6 884 = 306 012) ;
  - OLAM : `TTC = HT + AIR 5,5 %` (264 410 + 15 389 = 279 799) ;
  - HYSACAM : `TTC = HT + TVA 19,25 %` (240 120 + 46 223 = 286 343) ;
  - SINOHYDRO : le « MONTANT TTC » imprimé est en fait `HT − AIR` (614 339 − 33 789 = 580 550).
- **`isProforma`** : 131 `true` pour 42 115 200 FCFA, 136 `false` pour 38 646 977 FCFA. Le drapeau est déclenché par « PROFORMA » dans le XML : 3 seulement des 131 ont `PROFORMA` dans le chemin ; 4 des 136 `false` en ont un. Exemples : `HIST-FAC-0015` (« PROFORMA OIM 001.docx ») est `false` ; `HIST-FAC-0001` est `true` alors que le fichier contient à la fois la proforma 250010 et la facture 0040/CPS/2023. **Le taux de conversion proforma→facture n'est pas calculable de façon fiable en l'état.**
- **Remises** : 72 factures avec au moins un taux en % — **71 factures comportent du 15 %** (319 lignes : 316 « 15% » + 3 « 15 % »), 1 facture (`HIST-FAC-0093` GPT) comporte aussi 5 %, 1 facture (`HIST-FAC-0133` PROLOG) comporte 100 % (2 lignes). Clients à 15 % : UNHCR 34, CFAO 29, OCHA 2, SOLIDARITES 2, OIM 1, CCA 1, GPT 1, STE SADJO 1, PROLOG 1. Les autres valeurs du champ `remise` (35 000, 40 000, 60 000…) sont des montants FCFA, souvent la main-d'œuvre : **ne pas les sommer comme des remises**.

### 7.7 Ce que le XML révèle (paiement, coordonnées, fiche, temps)

Le champ `text` de `raw.json` ne contient pas le bas de page des factures. Le champ `xml` — jamais exploité dans `invoices_final.json` — contient des données structurantes :

| Donnée XML | Factures concernées | Valeur / commentaire |
|---|---:|---|
| `Mode de paiement` | 126 | **Virement bancaire / Orange money / Cash** (126/126) |
| `Date limite pour le paiement` | 126 | **« 1 mois »** (126/126) |
| `Date d'entrée au garage` | 123 | dates au format JJ/MM/AAAA |
| `Date de sortie au garage` | 100 | 100 valeurs |
| `Total heure presté` | 123 | heures déclarées (3 ; 3,5 ; 14…) |
| `N° de fiche de travail` | 31 renseignées | 94 mentions du champ ; 31 valeurs non vides |
| `N°BC` / champ `bc` | 12 | 11 CFAO (`PO…`) + 1 OLAM (`2400031737`) |
| `NUI` / `RCCM` / `BP` / `TEL` | 67 / 69 / 68 / 10 | voir §2.5 de DONNEES-STRUCTUREES ; blocs parfois recopiés du mauvais client |
| `Net à payer : XAF …` | 121 | = `amount` sur 121/121 lisibles ; le cas 0229 porte 78 240 dans un autre bloc, le texte dit 9 780 |
| `ORGANISATION/ENTREPRISE/PARTICULIER` | 121 | libellés XML : UNHCR PC 22, UNHCR 13, UNHCR IMC 5, UNHCR INTERSOS 5, UNHCR JRS… ; CFAO 45 ; SOLIDARITES 9 ; PAM 4 ; OCHA 3 ; CCA 3 |

**Couverture du bloc paiement par client** : UNHCR 50/50 ; CFAO MOBILITY CAMEROON 54/54 ; OIM 1/11 ; ACTION CONTRE LA FAIM 1/28 ; OCHA 3/4 ; SOLIDARITES INTERNATIONAL 9/9 ; PAM 3/4 ; CCA BANK 3/3 ; CONSEIL REGIONAL 1/1 ; STE SADJO BABA SARL 1/1. Les 141 autres factures ne portent pas ce bloc → **à confirmer**.

**Alertes coordonnées** :

- 4 factures UNHCR (et 1 OIM) reprennent le bloc CFAO (NUI M 097100000634, RCCM RC/DLA/1987B/4060) : ne pas utiliser pour UNHCR.
- 1 XML FEICOM porte le NUI CPS M021812675810Z : c'est l'émetteur, pas le client.
- Les documents OLAM/NAZIFA AUTO et CNPS portent les coordonnées de Nazifa Auto Service (tél 650 432 898, nazifaautoservice@yahoo.com) : tiers, pas le client.
- Les documents OLAM portent aussi l'en-tête OLAM (RC .DLA/1995 /B/014347/CC.M059500001389L ; N°STATISTIQUE 7844101S).
- Le pied de page CPS indique **BP 131 Maroua**, RC/MVR/18/B/063, Cont. M021812675810Z, tél. +237 694 44 49 35 / 677 51 43 38, `centrepolytechniquesahel@yahoo.com`, et un compte bancaire (non recopié). Le brief/CLAUDE.md indique **BP 313** : divergence à trancher.

**Conséquence pour l'automatisation** : ces champs existent déjà dans le document ; il suffit de les extraire et de les valider. En particulier, le **délai « 1 mois »** et le **mode « Virement / Orange money / Cash »** ne sont pas des inventions : ils sont imprimés sur 126 factures (CFAO 54/54, UNHCR 50/50, SOLIDARITES 9/9, CCA 3/3, OCHA 3/4, PAM 3/4, OIM 1/11, ACF 1/28, Conseil régional 1/1, Ste Sadjo 1/1).

### 7.8 Autres anomalies documentaires

- **Rapport d'expertise** : un seul document, `RAPPORT EXPERTISE\RAPPORT D EXPERTISE VIHICULE ITD 26121.docx` ; le contenu vise **ITD 25390** (incohérence nom de fichier/contenu). Champs vides : puissance fiscale, date 1ère MEC, numéro de série ; date d'examen et kilométrage 79 554 km présents ; constats en texte libre (carrosserie, freins, suspension, transmission…), aucune photo, aucun chiffrage, aucune signature exploitable. **Non structuré.**
- **Devis** : 3 seulement (`DEVIS TOLERIE ADAMA` 217 800 ; `DEVIS TOLERIE` 340 000 ; `DEVIS` sans montants), aucun lien structuré avec une facture. **1 seul dossier `PROFORMA`** (UNHCR), les autres proformas sont mélangées aux factures.
- **Bons de commande** : 12 factures avec `bc` (11 CFAO, 1 OLAM), 10 mentions `N°BC` dans le XML ; pas de référentiel BC/commande ni de montants engagés.
- **Bons de livraison** : 189 documents, 144 factures avec `hasBL`, 139 avec `blItems` (767 lignes), mais **aucune clé `blId`** ne relie un BL à une facture dans le JSON.
- **Offre technique OMS** : `offre technique CPS.docx` / `CPS 2.docx` indiquent `TEL : 694 44 4935`, `BP : 131 MAROUA-CAMEROUN` ; le pied de page des factures donne `+237 694 44 49 35 / 677 51 43 38` et BP 131. L'identité projet (CLAUDE.md) dit BP 313 : **divergence à confirmer** ; ne pas recopier une adresse sans arbitrage.
- **`FINANCIER.docx`** : titre « Niveau de maintenance A, B et C » mais aucune affectation A/B/C des 27 lignes ; seul forfait explicite : `Intervention/Année — 10 000 FCFA`. Voir §6.3.
- **`WHO RFP GARAGES -Septembre 2026-FR.docx`** : présent dans `FACTURE\FACT PARTICULIERS`, illisible (erreur d'extraction) ; absent des 267 factures. **1 document sur 536.**
- **Documents multi-clients** : `FACTURE\FACT UNHCR\FACT JUIN HCR\FACT 022.docx` contient une version UNHCR (IR 2,2 %) et une version CFAO (AIR 5,5 %) ; le client et le montant retenus dépendent de la table choisie. Plusieurs autres fichiers du dossier `FACT UNHCR` sont dans ce cas.

### 7.9 Synthèse : les 10 anomalies à traiter en priorité

| # | Anomalie | Impact | Action |
|---:|---|---|---|
| 1 | 3 copies OLAM/OIM à 2 054 900 au lieu de 713 300 | **+4 024 800 FCFA** ; 3 lignes | Corriger le parseur (exclure TOTAL PIECE/GENERAL) ; retenir 713 300 |
| 2 | 6 lignes de doublons résiduels (4 paires + 2 copies OLAM) | **2 336 856 FCFA** ; 6 lignes | Valider la fusion ; assiette prudente 74 400 521 / 261 |
| 3 | 14 champs `montantAIR`/`netAPayer` corrompus par concaténation | fiscalité non sommable | Rejouer le parseur sur `xml` ; valider les 14 |
| 4 | 7 montants (1 639 273 FCFA) contredits par un autre total du document | 7 factures | Arbitrer la version de référence (proforma / facture / avoir) |
| 5 | 36 numéros réutilisés sur 97 factures ; 2 sans numéro | traçabilité | Numérotation unique + clé composite |
| 6 | 34 factures sans immatriculation ; 44/95 km corrompus ; âge absent | suivi flotte | Référentiel véhicules + contrôle de saisie |
| 7 | 4 XML UNHCR + 1 OIM reprennent les coordonnées CFAO ; FEICOM porte le NUI CPS ; OLAM/CNPS portent Nazifa Auto | risque de fausse fiche client | Ne jamais copier un bloc sans contrôle d'identité |
| 8 | 131 `isProforma` dont seuls 3 ont PROFORMA dans le chemin | taux de conversion faux | Reclasser les documents (proforma / facture / avoir) |
| 9 | 115 factures sans marqueur fiscal ; 5 taux + 1 TVA 2,2 % atypique | assiette fiscale incertaine | Table de règles par client + validation |
| 10 | 16 sans date ; 118 multi-dates ; 43 `dates[0]` ≠ min | séries mensuelles fragiles | Date de facture + date d'entrée/sortie XML |

---

## 8. Informations manquantes à automatiser et recommandations priorisées

### 8.1 Ce que l'archive ne permet pas encore de savoir

| Information manquante | État dans l'archive | Conséquence |
|---|---|---|
| Identité légale du client (NUI/NIU, RCCM, BP, téléphone, courriel, contact, adresse) | 6 clients avec coordonnées exploitables (OLAM, CFAO, CCA, SINOHYDRO, AFCOOT, ACF) ; 48/54 sans coordonnées ; 0 courriel client ; plusieurs blocs XML recopiés à tort (UNHCR, FEICOM, CNPS) | Impossible d'établir une facture conforme ou de relancer |
| Conditions de paiement réelles (délai, mode, échéance, acompte) | 126 factures seulement (CFAO/UNHCR/SOLIDARITES/CCA/OCHA/PAM/OIM/ACF/CR/Ste Sadjo) ; mode et délai identiques ; 141 sans bloc | Risque de généralisation abusive ; pas d'encours |
| Règlements effectifs (date, référence, reste dû) | Aucune donnée | Impossible de calculer l'aging, les impayés ou le DSO |
| Fiche de diagnostic / ordre de réparation | `ficheTravail` 53/267 ; 31 n° de fiche XML ; `objet` 251/267 ; aucun symptôme/diagnostic structuré ; 12 BC | Pas de traçabilité avant/après, ni de base pour un devis |
| Contrôle qualité / restitution | Aucun champ ; formule générique « rien remarqué comme défaut » ; 1 seul rapport d'entretien | Impossible de mesurer la qualité ou de gérer la garantie |
| Rapport d'expertise structuré | 1 document ; champs MEC, puissance, n° série vides ; pas de photos ni de chiffrage | Expertise non réutilisable, non chiffrable |
| Catalogue articles / prestations | 322 désignations normalisées ; pas de code article, d'unité, de TVA par ligne ; fortes dispersions de prix | Stock, marge et devis non automatisables |
| Forfaits A/B/C | `FINANCIER.docx` sans affectation A/B/C ; libellés non homogènes ; 4 forfaits seulement observés | Devis forfaitaire impossible à fiabiliser |
| Référentiel véhicules (année, modèle, carburant, km fiable, prochaine échéance) | 34 sans immat ; 44/95 km corrompus ; âge absent ; 43 « prochaine vidange » en texte | Pas de maintenance préventive ni de relance |
| Lien devis → proforma → BC → BL → facture | 3 devis ; 12 BC ; 144 hasBL ; 767 blItems ; aucune clé de liaison | Cycle commercial non traçable |
| Marge / coût de revient | Aucun coût d'achat, aucun temps technicien structuré (heures XML 123) | Pas de pilotage de rentabilité |
| Utilisateurs / techniciens / signatures | 1 liste du personnel (hors factures), aucune signature exploitable | Pas de responsabilité nominative |

### 8.2 Recommandations priorisées

| Priorité | Chantier | Constat chiffré | À automatiser / champs | Effet attendu |
|---|---|---|---|---|
| **P0** | Référentiel client unique | 54 canoniques / 79 libellés bruts ; 30 mono-facture ; 3 `CLIENT NON IDENTIFIE` (611 500) ; 48 sans coordonnées | `client_id` stable, raison sociale, type *vérifié*, NUI/NIU, RCCM, BP, tél., courriel, contact, conditions de paiement, régime fiscal, remise contractuelle, banque/RIB, payeur/bénéficiaire/flotte | Factures conformes, relances, segmentation |
| **P0** | Numérotation et cycle documentaire | 36 numéros / 97 factures ; 2 sans numéro ; 14 × `001/CPS/26` ; 4 paires proforma/facture ; 3 paires même n° | Séquence unique (`FAC-AAAA-NNNNN` ou `CLIENT-AAAA-NNNN`), clé `facture_id`, liens `devis_id`, `bc_id`, `bl_id`, `proforma_id`, `avoir_id`, statut | Traçabilité de bout en bout |
| **P0** | Fiche de travail / diagnostic / contrôle qualité | 53/267 fiche ; 31 n° de fiche ; 12 BC ; 1 rapport d'entretien ; 0 checklist | Date entrée/sortie, km, carburant, symptômes, diagnostic, opérations, pièces, MO, technicien, contrôle qualité, essai, signatures, prochaine échéance | Historique véhicule, preuve, garantie |
| **P0** | Fiabiliser montants, totaux et parsing | 5 non justifiés ; 14 totaux corrompus ; 16 montants hors texte ; 200/62/5 bases | Rejouer sur `xml` ; exclure TOTAL/MAIN D'ŒUVRE des lignes ; concaténations ; remises en % vs montants ; contrôle `Σ lignes + MO` vs total imprimé ; alerte automatique | Fin du double comptage, CA fiable |
| **P1** | Fiscalité par client et par document | 115 sans marqueur ; 5 taux observés (TVA 19,25 ; AIR 5,5 ; AIR 2,2 ; IR 2,2 ; IR 5,5) ; TVA 2,2 atypique ; formules divergentes | Table `client × régime` (taux, base, ordre de calcul, arrondi) ; `tva`, `air`, `ir`, `ttc`, `net` séparés ; validation par le gérant | Facturation juste et audit de caisse |
| **P1** | Catalogue articles et forfaits A/B/C | 1 429 lignes ; 322 désignations ; PU 3 000–201 913 ; `FINANCIER` 27 lignes sans mapping | `article_code`, désignation, famille, unité, PU HT, TVA, remise max, véhicules compatibles, forfaits A/B/C (composition, inclusions, période, prix) | Devis rapides, stock et marge |
| **P1** | Référentiel véhicules et carnet d'entretien | 124 valeurs → 115 ; 34 sans immat ; 44 km corrompus ; âge absent ; 43 prochaines vidanges en texte | VIN/châssis normalisé, immat, marque/modèle, année/MEC, carburant, km, date entrée/sortie, heures, prochaine échéance, historique | Maintenance préventive, fidélisation |
| **P1** | Paiement et encours | 126/267 conditions ; 0 règlement ; pas de date d'échéance calculée | Extraire mode/délai, calculer échéance, saisir règlements/références/reste dû, âge des créances | Relances, trésorerie, DSO |
| **P2** | Rapport d'expertise structuré | 1 seul ; 4 champs vides ; pas de photo ni de chiffrage | Identité véhicule (VIN, immat, MEC, km, carburant), constats par zone, photos, mesures, chiffrage, conclusion, expert, date, lien devis/facture | Expertise réutilisable et opposable |
| **P2** | Devis / BC / BL | 3 devis ; 12 BC ; 144 hasBL ; 767 blItems ; pas de lien | Objet `Devis`, `BonCommande`, `BonLivraison`, lignes, montants, statut, lien facture | Conversion et contrôle des livraisons |
| **P2** | Dédoublonnage, versioning, archivage | 361 → 267 (94) ; 6 résiduels (2 336 856) ; 4 paires proforma/facture ; 3 paires même n° ; 1 doc illisible | Empreinte de contenu, regroupement de versions, hash, index source, pièces jointes, journal des fusions | Une facture = un dossier, pas 3 copies |
| **P2** | Tableaux de bord | Aucun KPI consolidé ; pas de marge ni d'aging | CA brut/corrigé, proforma→facture, top clients, familles, flotte, complétude, alertes | Pilotage commercial et opérationnel |

### 8.3 Cahier des champs minimal à automatiser

- **Client** : `client_id`, raison sociale, type vérifié (particulier / entreprise / ONG / administration / organisation internationale / interne), NUI/NIU, RCCM, BP, ville, téléphone, courriel, contact, conditions de paiement (mode, délai, échéance), régime fiscal (TVA/AIR/IR, taux), remise contractuelle, banque/RIB, payeur/bénéficiaire/flotte, statut actif.
- **Véhicule** : `vehicule_id`, immatriculation normalisée, VIN/châssis, marque, modèle, année/MEC, carburant, kilométrage (dernier connu + date), prochaine échéance, client propriétaire, client payeur, historique.
- **Intervention** : `intervention_id`, fiche/OR, date entrée, date sortie, heures prestées, technicien, symptômes, diagnostic, travaux réalisés, pièces posées, main-d'œuvre, contrôle qualité, essai routier, observations, prochaine vidange, signatures.
- **Document** : `document_id`, type (devis / proforma / BC / BL / facture / avoir), numéro unique, date, exercice, client, véhicule, statut, devise, liens (`devis_id`, `bc_id`, `bl_id`, `facture_id`), `amount` HT/TVA/AIR/IR/TTC/net, source(s), version.
- **Ligne** : `ligne_id`, code article, désignation normalisée, famille, quantité, unité, PU HT, remise (% ou montant), TVA, total, type (pièce / main-d'œuvre / forfait).
- **Paiement** : `paiement_id`, facture, date, montant, mode (virement / Orange Money / espèces / chèque), référence, échéance, reste dû, statut.

### 8.4 Séquencement proposé

| Horizon | Livrable | Contenu |
|---|---|---|
| **0–30 jours** | Socle client + numérotation + correctifs montants | Charger `client_profiles.json` dans un référentiel ; arbitrer les alias (`FEICOM — CHEF D'AGENCE`, `UNDSS (PNUD)`), identifier `CLIENT NON IDENTIFIE` et `TOLERIE PEINTURE` ; numérotation unique ; corriger OLAM + 6 doublons ; bloquer la saisie sans immatriculation ni date. |
| **30–90 jours** | Fiche de travail, catalogue, fiscalité, véhicules | Formulaire de réception/diagnostic/QC ; catalogue articles + forfaits A/B/C ; règles TVA/AIR/IR par client ; carnet véhicule avec km et échéance ; extraction XML (paiement, entrées/sorties, heures, n° fiche). |
| **90–180 jours** | Cycle documentaire complet et pilotage | Devis→BC→BL→facture liés ; paiements et âge des créances ; tableau de bord CA/marge/flotte ; rapport d'expertise structuré avec photos ; dédoublonnage par empreinte. |

---

## 9. Annexes

### Annexe A — Tableau des 54 clients canoniques

| Rang | Client | Type probable | Nb | CA brut | Part | Panier moyen | Période | Véh. | Proformas | Paiement |
|---:|---|---|---:|---:|---:|---:|---|---:|---:|---|
| 1 | UNHCR | Organisation internationale | 50 | 16 035 082 | 19,85 % | 320 702 | 2026-02-04 → 2026-07-29 | 28 | 27 | 50/50 |
| 2 | CFAO MOBILITY CAMEROON | Entreprise | 54 | 11 661 882 | 14,44 % | 215 961 | 2026-02-16 → 2026-11-11 | 28 | 28 | 54/54 |
| 3 | OIM | Organisation internationale | 11 | 8 765 157 | 10,85 % | 796 832 | 2026-05-08 → 2026-11-23 | 6 | 5 | 1/11 |
| 4 | ACTION CONTRE LA FAIM | ONG | 28 | 7 979 425 | 9,88 % | 284 979 | 2026-05-11 → 2026-11-25 | 8 | 15 | 1/28 |
| 5 | OLAM CAMEROUN SA | Entreprise | 15 | 5 147 414 | 6,37 % | 343 161 | 2024-04-19 → 2026-11-27 | 3 | 9 | 0/15 |
| 6 | CICR | Organisation internationale | 6 | 3 671 000 | 4,55 % | 611 833 | 2026-07-21 → 2026-10-26 | 1 | 0 | 0/6 |
| 7 | FEICOM | Administration | 12 | 3 486 364 | 4,32 % | 290 530 | 2026-06-18 → 2026-10-30 | 4 | 6 | 0/12 |
| 8 | OCHA | Organisation internationale | 4 | 2 477 340 | 3,07 % | 619 335 | 2026-05-08 → 2026-11-09 | 3 | 3 | 3/4 |
| 9 | FONDATION BETHLEEM | ONG | 1 | 2 385 000 | 2,95 % | 2 385 000 | 2026-09-18 → 2026-09-18 | 0 | 0 | 0/1 |
| 10 | SOLIDARITES INTERNATIONAL | ONG | 9 | 1 736 507 | 2,15 % | 192 945 | 2026-05-20 → 2026-11-23 | 2 | 3 | 9/9 |
| 11 | PAM | Organisation internationale | 4 | 1 600 750 | 1,98 % | 400 188 | 2026-06-01 → 2026-11-16 | 2 | 1 | 3/4 |
| 12 | PUI | ONG | 1 | 1 320 000 | 1,63 % | 1 320 000 | 2026-10-07 → 2026-10-07 | 0 | 1 | 0/1 |
| 13 | CCA BANK | Entreprise | 3 | 1 294 153 | 1,60 % | 431 384 | 2026-06-26 → 2026-11-30 | 2 | 3 | 3/3 |
| 14 | PNUD | Organisation internationale | 4 | 1 258 463 | 1,56 % | 314 616 | 2026-10-27 → 2026-11-17 | 3 | 4 | 0/4 |
| 15 | CNPS | Administration | 2 | 1 169 828 | 1,45 % | 584 914 | 2026-09-28 → 2026-09-28 | 1 | 0 | 0/2 |
| 16 | DAKAWA EPOUSE MOSSA GERMAINE | Particulier | 1 | 953 000 | 1,18 % | 953 000 | 2026-04-18 → 2026-04-18 | 1 | 1 | 0/1 |
| 17 | SINOHYDRO CORPORATION LIMITED CAMEROON | Entreprise | 2 | 939 339 | 1,16 % | 469 670 | 2026-09-16 → 2026-11-16 | 2 | 1 | 0/2 |
| 18 | JHPIEGO | ONG | 4 | 743 482 | 0,92 % | 185 870 | 2026-06-27 → 2026-09-24 | 1 | 0 | 0/4 |
| 19 | PSRDREN | Administration | 2 | 724 241 | 0,90 % | 362 120 | 2026-09-10 → 2026-09-10 | 2 | 2 | 0/2 |
| 20 | CLIENT NON IDENTIFIE | À confirmer | 3 | 611 500 | 0,76 % | 203 833 | 2026-06-22 → 2026-10-14 | 2 | 2 | 0/3 |
| 21 | ACMS | ONG | 8 | 604 001 | 0,75 % | 75 500 | 2026-06-23 → 2026-12-04 | 3 | 6 | 0/8 |
| 22 | UNDSS (PNUD) | Organisation internationale | 1 | 500 500 | 0,62 % | 500 500 | 2026-12-01 → 2026-12-01 | 1 | 1 | 0/1 |
| 23 | ZHONGLIN INTERNATIONAL CONSTRUCTION | Entreprise | 1 | 482 611 | 0,60 % | 482 611 | 2026-09-02 → 2026-09-02 | 1 | 0 | 0/1 |
| 24 | GPT (SOLENER / CONSULGAL / LUXAN) | Entreprise | 3 | 435 165 | 0,54 % | 145 055 | 2026-05-09 → 2026-06-27 | 3 | 0 | 0/3 |
| 25 | CONSEIL REGIONAL | Administration | 1 | 324 294 | 0,40 % | 324 294 | 2026-05-15 → 2026-05-15 | 1 | 0 | 1/1 |
| 26 | HYSACAM | Entreprise | 1 | 286 343 | 0,35 % | 286 343 | 2026-08-27 → 2026-08-27 | 1 | 0 | 0/1 |
| 27 | PERSONNEL CPS | Interne (personnel CPS) | 4 | 286 000 | 0,35 % | 71 500 | 2026-10-09 → 2026-12-04 | 4 | 1 | 0/4 |
| 28 | FNE | Administration | 3 | 285 963 | 0,35 % | 95 321 | 2026-09-28 → 2026-10-23 | 2 | 0 | 0/3 |
| 29 | UNOWAS | Organisation internationale | 1 | 279 226 | 0,35 % | 279 226 | 2026-10-15 → 2026-10-15 | 1 | 1 | 0/1 |
| 30 | CRM | À confirmer | 1 | 278 435 | 0,34 % | 278 435 | 2026-08-12 → 2026-08-12 | 1 | 0 | 0/1 |
| 31 | TPGM | Entreprise | 1 | 258 000 | 0,32 % | 258 000 | 2026-07-11 → 2026-07-11 | 1 | 0 | 0/1 |
| 32 | AFCOOT CANAL+ | Entreprise | 2 | 227 365 | 0,28 % | 113 682 | 2025-05-14 → 2026-11-20 | 2 | 1 | 0/2 |
| 33 | SIGHT SAVERS | ONG | 2 | 226 896 | 0,28 % | 113 448 | 2026-05-26 → 2026-11-11 | 1 | 1 | 0/2 |
| 34 | CIMA | Entreprise | 2 | 220 788 | 0,27 % | 110 394 | 2026-09-21 → 2026-10-21 | 2 | 0 | 0/2 |
| 35 | TOLERIE PEINTURE | À confirmer | 1 | 172 500 | 0,21 % | 172 500 | 2026-08-31 → 2026-08-31 | 1 | 0 | 0/1 |
| 36 | STE SADJO BABA SARL | Entreprise | 1 | 161 353 | 0,20 % | 161 353 | 2026-05-25 → 2026-05-25 | 1 | 1 | 1/1 |
| 37 | GMC ASSURANCE | Entreprise | 1 | 160 000 | 0,20 % | 160 000 | — → — | 0 | 0 | 0/1 |
| 38 | SCTB | Entreprise | 1 | 154 885 | 0,19 % | 154 885 | 2026-08-17 → 2026-08-17 | 1 | 0 | 0/1 |
| 39 | SURETE NATIONALE | Administration | 1 | 150 000 | 0,19 % | 150 000 | 2026-08-05 → 2026-08-05 | 1 | 0 | 0/1 |
| 40 | FEICOM — CHEF D'AGENCE | Administration | 1 | 143 000 | 0,18 % | 143 000 | 2026-12-11 → 2026-12-11 | 1 | 1 | 0/1 |
| 41 | COOPERATION CAMEROUN-TCHAD | Administration | 1 | 135 000 | 0,17 % | 135 000 | 2026-10-05 → 2026-10-05 | 1 | 0 | 0/1 |
| 42 | GROUPEMENT AE/WFP/GIC | Entreprise | 1 | 134 744 | 0,17 % | 134 744 | 2026-09-08 → 2026-09-08 | 1 | 0 | 0/1 |
| 43 | PROLOG | Entreprise | 1 | 119 691 | 0,15 % | 119 691 | 2026-07-21 → 2026-07-21 | 1 | 1 | 0/1 |
| 44 | MISSION DU CONTROLE | Administration | 1 | 112 194 | 0,14 % | 112 194 | 2026-12-07 → 2026-12-07 | 1 | 0 | 0/1 |
| 45 | CABTAL | ONG | 1 | 102 742 | 0,13 % | 102 742 | 2026-09-15 → 2026-09-15 | 1 | 0 | 0/1 |
| 46 | DRC | ONG | 1 | 102 742 | 0,13 % | 102 742 | 2026-08-24 → 2026-08-24 | 1 | 1 | 0/1 |
| 47 | LABORES GAROUA | Entreprise | 1 | 95 000 | 0,12 % | 95 000 | 2026-11-22 → 2026-11-22 | 1 | 1 | 0/1 |
| 48 | DELEGATION (MME LE DELEGUE) | Administration | 1 | 74 500 | 0,09 % | 74 500 | 2026-10-29 → 2026-10-29 | 1 | 1 | 0/1 |
| 49 | FONDS REGIONAL | Administration | 1 | 70 000 | 0,09 % | 70 000 | 2026-09-11 → 2026-09-11 | 1 | 1 | 0/1 |
| 50 | GOOD NEIGHBORS CAMEROON | ONG | 1 | 70 000 | 0,09 % | 70 000 | 2026-12-04 → 2026-12-04 | 0 | 0 | 0/1 |
| 51 | WORLD SERVICE | ONG | 1 | 59 812 | 0,07 % | 59 812 | 2026-09-03 → 2026-09-03 | 1 | 1 | 0/1 |
| 52 | NESTLE | Entreprise | 1 | 43 500 | 0,05 % | 43 500 | 2026-07-20 → 2026-07-20 | 1 | 0 | 0/1 |
| 53 | RAZEL | Entreprise | 1 | 35 000 | 0,04 % | 35 000 | 2026-09-03 → 2026-09-03 | 1 | 1 | 0/1 |
| 54 | COLLEGE PROTESTANT DU NORD | Autre (établissement scolaire) | 1 | 10 000 | 0,01 % | 10 000 | 2026-10-15 → 2026-10-15 | 0 | 0 | 0/1 |

*Type probable = heuristique de nom, non vérifiée. Paiement = nombre de factures portant le bloc XML mode+délai ; 0 = à confirmer.*

### Annexe B — Fichiers produits et où trouver chaque chiffre

| Fichier | Contenu |
|---|---|
| [`docs/base/ANALYSE-CLIENTS.md`](ANALYSE-CLIENTS.md) | Le présent rapport |
| [`docs/base/DONNEES-STRUCTUREES.md`](DONNEES-STRUCTUREES.md) | Schéma des données, conventions, flags, limites |
| [`tools/base_data/client_profiles.json`](../../tools/base_data/client_profiles.json) | 54 profils de facturation |
| [`tools/base_data/analysis_summary.json`](../../tools/base_data/analysis_summary.json) | Agrégats, catalogue, anomalies avec `archiveId` |
| [`tools/base_data/clients_ranking.csv`](../../tools/base_data/clients_ranking.csv) | Classement client (tableur) |
| [`tools/base_data/catalogue_prestations.csv`](../../tools/base_data/catalogue_prestations.csv) | 322 désignations, prix et clients |
| [`tools/base_data/vehicules.csv`](../../tools/base_data/vehicules.csv) | Plaques récurrentes |
| [`tools/base_analyse_clients.py`](../../tools/base_analyse_clients.py) | Génération des JSON/CSV et contrôles |
| [`tools/base_build_rapport.py`](../../tools/base_build_rapport.py) | Génération de ce rapport |
| [`tools/base_xml_audit.py`](../../tools/base_xml_audit.py) | Audit XML (paiement, coordonnées, N° de fiche) |

### Annexe C — Contrôles de cohérence exécutés

- `Σ amount = 80 762 177` ; `42 115 200 (proformas) + 38 646 977 (non-proformas) = 80 762 177` ; `131 + 136 = 267`.
- `267 + 94 = 361` documents candidats ; `Σ sourceFiles = 361` ; 68 factures multi-sources (45 × 2, 20 × 3, 3 × 4).
- `76 737 377 − 2 336 856 = 74 400 521` ; `267 − 6 = 261`.
- `Σ top 15 = 69 988 365` soit `86,66 %` de 80 762 177 (`86,65 %` par somme des parts arrondies) ; `Σ top 5 = 49 588 960` soit `61,40 %` (`61,39 %` arrondi).
- Catalogue : 1 429 lignes, 66 390 086 FCFA, 322 désignations ; `Σ familles = 100,00 %`.
- XML : 126/267 blocs paiement ; 121/121 `Net à payer` lisibles = `amount` ; 123 dates d'entrée, 100 dates de sortie, 123 heures.
- Vérification indépendante : `python -X utf8 tools/base_analyse_clients.py` réécrit les fichiers ; les sommes et compteurs sont imprimés en console.

### Annexe D — Glossaire

- **Proforma** : facture provisoire / devis facturé, sans valeur d'encaissement tant qu'elle n'est pas convertie en facture définitive.
- **AIR** : acompte sur impôt sur le revenu retenu à la source (5,5 % ou 2,2 % dans l'archive).
- **IR** : impôt sur le revenu retenu (2,2 % ou 5,5 % dans l'archive).
- **TVA** : taxe sur la valeur ajoutée (19,25 % dans l'archive ; une mention atypique 2,2 %).
- **NUI / NIU** : numéro d'identifiant unique du contribuable ; **RCCM / RC** : registre du commerce ; **BP** : boîte postale.
- **FCFA / XAF** : franc CFA d'Afrique centrale ; tous les montants sont en FCFA entiers.
- **`amount`** : montant retenu par le pipeline dans `invoices_final.json` ; **`CA brut`** : somme de `amount` pour un client ; **`CA corrigé`** et **`CA retenu estimé`** : voir §1.3.
- **Top 5 désignations** : cinq désignations normalisées les plus fréquentes en nombre de lignes pour un client ; les montants associés sont des sommes de lignes, pas le CA du client.

### Annexe E — Notes de normalisation

- **Famille** : les règles sont dans `tools/base_analyse_clients.py` (`FAMILLE_RULES`). Elles sont lexicales et perfectibles (ex. une courroie de climatisation est classée en climatisation, un filtre à pollen en vidange/entretien). Les variantes brutes restent dans le CSV pour audit.
- **Désignations** : les règles sont dans `clean_designation` ; elles retirent les références entre parenthèses et les nombres ≥ 4 chiffres, ce qui peut fusionner deux pièces différentes portant le même libellé générique. Pour un usage catalogue, valider les 322 lignes avec le magasinier.
- **Marque** : « Toyota » regroupe les libellés modèles/carrosseries Toyota (Hilux, LC, Prado, Fortuner, RAV4, Hiace, Coaster, Hard Top) ; les pick-up et « HARD TOP » sont considérés Toyota sur la base des modèles observés. Les libellés génériques CAMION restent séparés.
- **Plaques** : la normalisation retire espaces, suffixes `DOIT`, `MOBILE 3 CH` et fragments après `/`. Elle ne corrige pas les erreurs de saisie (ex. `ITD 255524` vs `ITD 25525`, `CE 030PD`/`CE 030 PD`).

---

*Rapport généré le 19 décembre 2026 à partir de l'archive BASE. Dernière vérification des compteurs : `analysis_summary.json` → `kpis`. Pour toute correction, modifier le script d'analyse puis régénérer ; ne pas éditer les chiffres à la main.*

