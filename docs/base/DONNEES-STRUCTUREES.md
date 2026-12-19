# Données structurées — clients, véhicules et prestations

**GARAGES CPS MAROUA — archive BASE** · 19 décembre 2026

Ce document décrit les fichiers structurés produits par `tools/base_analyse_clients.py` à partir de `tools/base_data/invoices_final.json` et `tools/base_data/raw.json`. Il sert de contrat de lecture pour charger les profils de facturation (référentiel client, régime fiscal, numérotation, conditions de paiement) sans réinventer ni surestimer les données.

> **Périmètre.** 267 factures/proformas uniques, 54 clients canoniques, 124 valeurs d'immatriculation distinctes (115 après normalisation). Les 189 bons de livraison, 3 devis, 1 proforma isolé et 1 rapport d'expertise du corpus ne sont pas des factures et ne sont pas comptés dans les profils.

## 1. Fichiers produits

| Fichier | Contenu | Usage |
|---|---|---|
| [`tools/base_data/client_profiles.json`](../../tools/base_data/client_profiles.json) | 54 profils clients canoniques (CA, paniers, période, véhicules, top prestations, fiscalité, numérotation, paiement, coordonnées, flags) | Chargement des profils de facturation |
| [`tools/base_data/analysis_summary.json`](../../tools/base_data/analysis_summary.json) | Tous les agrégats du rapport : KPI, top 15, concentration, mensuel, véhicules, catalogue, anomalies, 54 clients | Audit et reproduction des chiffres |
| [`tools/base_data/clients_ranking.csv`](../../tools/base_data/clients_ranking.csv) | Classement client (54 lignes, séparateur `;`, UTF-8 BOM) | Tableur / contrôle |
| [`tools/base_data/catalogue_prestations.csv`](../../tools/base_data/catalogue_prestations.csv) | 322 désignations normalisées, occurrences, quantités, prix, clients | Base de travail catalogue |
| [`tools/base_data/vehicules.csv`](../../tools/base_data/vehicules.csv) | Immatriculations normalisées récurrentes (≥ 2 factures) | Analyse flotte |
| [`tools/base_analyse_clients.py`](../../tools/base_analyse_clients.py) | Script unique de génération et de vérification | Reproductibilité |
| [`tools/base_xml_audit.py`](../../tools/base_xml_audit.py) | Audit des champs présents dans le XML Word (paiement, N° de fiche, coordonnées) | Preuve des champs XML |
| [`tools/base_build_rapport.py`](../../tools/base_build_rapport.py) | Génération de `ANALYSE-CLIENTS.md` depuis les JSON | Reproductibilité du rapport |
| [`tools/base_verify.py`](../../tools/base_verify.py) | 58 contrôles automatiques sur les livrables | Vérification finale |
| [`docs/base/ANALYSE-CLIENTS.md`](ANALYSE-CLIENTS.md) | Rapport analytique rédigé, chiffré et sourcé | Lecture métier |
| [`tools/base_data/HASHES.sha256`](../../tools/base_data/HASHES.sha256) | Empreintes SHA-256 des livrables au 19/12/2026 | Intégrité / audit |

Reconstruction (depuis la racine du projet) : `python -X utf8 tools/base_analyse_clients.py`, puis `python -X utf8 tools/base_build_rapport.py`, puis `python -X utf8 tools/base_verify.py`. Les scripts sont déterministes ; l'analyse n'écrit que dans `tools/base_data/` et le rapport dans `docs/base/`.

## 2. `client_profiles.json` — schéma

```jsonc
{
  "meta": {
    "titre": "...",
    "source": "tools/base_data/invoices_final.json + tools/base_data/raw.json",
    "genere_le": "2026-12-19",
    "perimetre": "...",
    "regles_de_calcul": { /* ... */ },
    "avertissements": [ /* ... */ ]
  },
  "clients": [ /* 54 objets, triés par ca_brut_fcfa décroissant */ ]
}
```

### 2.1 Champs d'un profil client

| Champ | Type | Définition / règle |
|---|---|---|
| `id` | string `CLI-001`… | Identifiant d'ordre de classement. **Non stable** si le classement change : utiliser `nom` comme clé. |
| `nom` | string | Nom canonique issu de `invoices_final.json` (`client`). 54 valeurs, dont `CLIENT NON IDENTIFIE`. |
| `type_probable` | enum | `ORGANISATION_INTERNATIONALE`, `ONG`, `ENTREPRISE`, `ADMINISTRATION`, `PARTICULIER`, `INTERNE`, `AUTRE`, `A_CONFIRMER`. Déduit du nom/acronyme, **non vérifié** auprès du client. |
| `type_confiance` | `haute` \| `moyenne` \| `faible` | Confiance dans la typologie ; `faible` = acronyme ou entité à confirmer. |
| `nb_factures` | int | Nombre de lignes de `invoices_final.json` pour ce client (proformas inclus). |
| `nb_proformas` / `part_proformas_pct` | int / float | Lignes dont `isProforma=true` / part dans les factures du client. Voir §6 : le drapeau est imparfait. |
| `ca_brut_fcfa` | int | Somme du champ `amount` tel que livré. **Chiffre de référence du rapport.** |
| `ca_corrige_fcfa` | int | `amount` après correction des 3 copies OLAM/OIM (2 054 900 → 713 300). Total : 76 737 377 FCFA. |
| `ca_retenu_estime_fcfa` | int | `ca_corrige` moins 6 lignes de doublons résiduels quasi certains (2 336 856 FCFA). Total : 74 400 521 FCFA / 261 lignes. **Estimation, à valider par le gérant.** |
| `part_ca_brut_pct` | float | Part du client dans 80 762 177 FCFA. |
| `panier_moyen_fcfa` / `panier_median_fcfa` | int | Moyenne et médiane des `amount` du client. |
| `min_fcfa` / `max_fcfa` | int | Plus petit / plus grand `amount` du client. |
| `date_premiere` / `date_derniere` | date ISO ou `null` | `dates[0]` minimal / maximal. Voir §6 (dates multiples). |
| `nb_sans_date` | int | Factures sans aucune date extraite. |
| `vehicules` | objet | `nb_immatriculations_distinctes`, `immatriculations` (liste normalisée), `nb_factures_sans_immatriculation`. Voir §3. |
| `top_designations` | array (5) | Désignations normalisées les plus fréquentes : `designation`, `occurrences`, `montant_fcfa` (somme des lignes). |
| `top_familles` | array (4) | Familles : `famille`, `montant_fcfa`, `part_pct` (part du montant des lignes du client). |
| `fiscalite` | objet | Voir §2.2. |
| `numerotation` | objet | Voir §2.3. |
| `mode_facturation_observe` | string | `proforma majoritaire`, `mix proforma/facture` ou `facture`. |
| `paiement` | objet | Voir §2.4. |
| `condition_paiement` / `delai_paiement` | string | Libellé lisible résumant `paiement`, ou `à confirmer (…)`. |
| `programmes_xml` | objet | Libellés bruts du champ XML `ORGANISATION/ENTREPRISE/PARTICULIER` (ex. UNHCR PC, UNHCR IMC, UNHCR INTERSOS, CFAO…). Utile pour UNHCR/CFAO. |
| `coordonnees` | objet | `rccm_rc`, `nui_statistique`, `bp`, `telephone`, `email`, `source`, + `capital`/`note`/`nbc_exemples` éventuels. Voir §2.5. |
| `flags` | array de strings | Alertes machine (voir §2.6). |
| `rang_ca_brut` / `part_cumulee_pct` | int / float | Ajoutés par le classement (présents dans le JSON). |

### 2.2 `fiscalite`

```jsonc
"fiscalite": {
  "mentions_dans_textes": {"tva_19_25": 0, "tva_2_2": 0, "air_5_5": 40, "air_2_2": 10, "ir_2_2": 0, "ir_5_5": 0},
  "taux_observes": ["AIR 5,5 % (40 mentions)", "AIR 2,2 % (10 mentions)"],
  "champs_totaux_renseignes": {"montantTVA": 0, "montantAIR": 1, "montantIR": 0},
  "nb_factures_avec_tva": 0, "nb_factures_avec_air": 50, "nb_factures_avec_ir": 0,
  "remises_taux": {"15%": 146}, "nb_factures_avec_remise": 34
}
```

- Les `mentions_dans_textes` sont des **mentions textuelles** (regex sur `xml` + `text` des fichiers sources, doublons inclus). Une facture peut cumuler plusieurs taux ; la somme des compteurs peut donc dépasser `nb_factures`. Les compteurs servent à orienter un paramétrage, **pas à établir un régime fiscal contractuel**.
- Les `champs_totaux_renseignes` comptent les champs numériques `montantTVA`, `montantAIR`, `montantIR` non nuls dans `totaux` (souvent absents ou corrompus, cf. rapport §7.2).
- `remises_taux` ne retient que les valeurs contenant `%` : 316 lignes `15%` + 3 lignes `15 %` sur 71 factures ; cas atypiques : `5%` (HIST-FAC-0093) et `100%` (HIST-FAC-0133). Les autres valeurs de `remise` (35 000, 40 000…) sont des montants FCFA et souvent la main-d'œuvre, pas des remises.
- Taux observés dans l'archive : **TVA 19,25 %**, **AIR 5,5 %**, **AIR 2,2 %**, **IR 2,2 %**, **IR 5,5 %**, et une mention atypique **TVA 2,2 %**. Le régime n'est pas homogène : 115 factures ne portent aucun marqueur ; 107 AIR 5,5 ; 37 AIR 2,2 ; 17 TVA 19,25 ; 9 IR 2,2 ; 2 IR 5,5 ; 1 TVA 2,2 (comptages bruts, doublons inclus).

### 2.3 `numerotation`

| Champ | Description |
|---|---|
| `prefixe_observe` | Segment alphabétique client le plus fréquent du numéro (`CFAO`, `UNHCR`, `ACF`, `OLAM`, `OIM`…), `null` si absent (ex. numéros `001/CPS/26`). |
| `format_dominant` | Motif le plus fréquent, chiffres remplacés par `N` (ex. `NNN/CFAO/CPS/NNN`). |
| `formats_observes` | 3 motifs les plus fréquents avec leur nombre. |
| `exemples` | Jusqu'à 4 numéros réels distincts. |
| `nb_sans_numero` | Nombre de factures sans numéro (2 au total). |

**Attention :** le numéro n'est pas une clé unique (36 numéros réutilisés sur 97 factures ; 14 × `001/CPS/26`). Ne pas l'utiliser pour joindre une facture sans clé composite (`archiveId`, client, date, montant).

### 2.4 `paiement` — découverte XML

Le champ `text` de `raw.json` est tronqué et ne contient pas le bloc « INFORMATION SUR LES SERVICES RENDUS ». Le champ `xml` le contient. Sur **126 factures / 267 (47,2 %)**, on lit :

- `Mode de paiement : Virement bancaire/Orange money/Cash` — **126/126** ;
- `Date limite pour le paiement : 1 mois` — **126/126**.

Couverture : CFAO 54/54, UNHCR 50/50, SOLIDARITES 9/9, CCA BANK 3/3, OCHA 3/4, PAM 3/4, OIM 1/11, ACTION CONTRE LA FAIM 1/28, CONSEIL REGIONAL 1/1, STE SADJO BABA SARL 1/1. **Les 141 autres factures n'ont pas ce bloc : `à confirmer`.**

```jsonc
"paiement": {
  "mode_observe": "Virement bancaire/Orange money/Cash",
  "delai_observe": "1 mois",
  "nb_factures_renseignees": 54, "couverture": "54/54",
  "source": "XML des factures — champs 'Mode de paiement' et 'Date limite pour le paiement'",
  "note": "Valeurs observees sur le nouveau modele de facture ; ..."
}
```

Le même XML contient `Date d'entrée au garage` (123), `Date de sortie au garage` (100), `Total heure presté` (123) et parfois `N° de fiche de travail` (31 valeurs non vides) : ces champs ne sont pas dans le JSON structuré `invoices_final.json` et restent à extraire.

### 2.5 `coordonnees`

Seules les informations **directement rattachées au client** sont retenues. Les blocs recopiés d'un autre client sont signalés et exclus.

| Client | NUI / N° statistique | RCCM / RC | BP | Téléphone | Source |
|---|---|---|---|---|---|
| OLAM CAMEROUN SA | N°STATISTIQUE `7844101S` | `RC .DLA/1995 /B/014347/CC.M059500001389L` | — | — | En-tête facture OLAM |
| CFAO MOBILITY CAMEROON | `M 097100000634` | `RC/DLA/1987B/4060` | `1217 DLA` / `Z.I 1217 BONABERI` | `233 50 64 00 / 233 42 64 10` | XML n=54 ; `bc` n=12 (N°BC `PO13 8872`…) |
| CCA BANK | `M129700010262T` | `RC/DLA/2024/19/1740` | `BP 2324 DOUALA-CAMEROUN` | — | XML HIST-FAC-0087 et 2 autres |
| SINOHYDRO CORP. LTD CAMEROON | `M111000 034301 Z` | — | `34515 YAOUNDE` | — | XML HIST-FAC-0172/0225 |
| AFCOOT CANAL+ | `M090800025753K` | `RC/DLA/2008/B1657` | `DOUALA (CANAL+)` | — | XML HIST-FAC-0003 |
| ACTION CONTRE LA FAIM | `M 11412219174Y` | — | `1778` | — | XML HIST-FAC-0021 |

**À ne pas réutiliser sans vérification :**

- 4 factures UNHCR (et 1 OIM) portent le bloc CFAO (`M 097100000634`, `RC/DLA/1987B/4060`) : copie de modèle, pas les coordonnées d'UNHCR.
- 1 XML FEICOM porte le NUI CPS `M021812675810Z` (celui de l'émetteur).
- Les documents OLAM/NAZIFA AUTO et CNPS portent `Tél 650 432 898`, `nazifaautoservice@yahoo.com` : coordonnées de **Nazifa Auto Service**, un tiers.

Pour les 48 autres clients : **aucune coordonnée fiscale fiable dans l'archive → `à confirmer`**. Le pied de page CPS contient : BP 131 Maroua, RC/MVR/18/B/063, Cont. M021812675810Z, tél. +237 694 44 49 35 / 677 51 43 38, `centrepolytechniquesahel@yahoo.com` et un compte bancaire (non recopié ici). Le brief/CLAUDE.md indique BP 313 : **divergence BP 131 / BP 313 à confirmer**.

### 2.6 `flags` — valeurs possibles

| Flag | Signification |
|---|---|
| `N_facture(s)_sans_date` | N factures sans date extraite. |
| `N_facture(s)_sans_immatriculation` | N factures sans immatriculation exploitable après normalisation. |
| `uniquement_des_proformas` | Toutes les lignes du client sont `isProforma=true` (aucune facture finale dans l'archive). |
| `impacte_par_corrections_ou_doublons_voir_rapport` | Client touché par une correction de montant ou un doublon résiduel. |
| `paiement_renseigne_N_sur_M` | Bloc paiement XML présent sur N des M factures. |
| `4_factures_XML_portent_les_coordonnees_CFAO_a_ignorer` | UNHCR : 4 XML reprennent le bloc CFAO (M 097100000634 / RC/DLA/1987B/4060). |
| `1_XML_porte_le_NUI_CPS_M021812675810Z_pas_celui_de_FEICOM` | FEICOM : le NUI présent est celui de l'émetteur CPS. |
| `des_XML_contiennent_les_coordonnees_du_tiers_NAZIFA_AUTO` | OLAM/CNPS : coordonnées du tiers Nazifa Auto Service, à ne pas attribuer au client. |
| `alias_probable_de_FEICOM_a_confirmer` | `FEICOM — CHEF D'AGENCE` (1 facture, 143 000) probablement à fusionner avec `FEICOM`. |
| `libelle_activite_pas_une_raison_sociale` | `TOLERIE PEINTURE` (1 facture, 172 500) : libellé d'activité, client à identifier. |
| `client_a_identifier` | `CLIENT NON IDENTIFIE` (3 factures, 611 500). |
| `client_interne` | `PERSONNEL CPS` : client interne, à isoler du CA externe. |
| `acronyme_a_confirmer` / `type_entite_a_confirmer` | Typologie à valider (CRM, DRC, PSRDREN, SCTB, TPGM, CIMA, LABORES, PROLOG, WORLD SERVICE). |
| `rattachement_PNUD_a_confirmer` | `UNDSS (PNUD)` (1 facture, 500 500) : entité distincte ou rattachée à PNUD ? |
| `4_factures_XML_portent_les_coordonnees_CFAO_a_ignorer` | UNHCR : bloc CFAO recopié dans le XML. |
| `1_XML_porte_le_NUI_CPS_M021812675810Z_pas_celui_de_FEICOM` | FEICOM : NUI émetteur dans le XML. |
| `des_XML_contiennent_les_coordonnees_du_tiers_NAZIFA_AUTO` | OLAM/CNPS : ne pas attribuer ces coordonnées au client. |

## 3. Règles de normalisation

| Objet | Règle | Effet |
|---|---|---|
| Date de référence | `dates[0]` (première date du tableau), pas `min(dates)` | 43/251 factures datées ont une date antérieure dans `dates[]` (souvent BL ou pièce jointe) ; 118 ont > 1 date distincte. |
| Immatriculation | Majuscules, suppression espaces, suffixe `DOIT…`, segment après `/` ; suppression `MOBILE 3 CH` | 124 valeurs brutes → 115 identifiants normalisés ; 34 factures sans immat (40 après nettoyage). |
| Marque | `vehicule.marque` (136) + récupération texte `marque … IMM` (65) → 201 libellés ; règles Toyota/Isuzu/Ford… | 154 Toyota, 66 non renseigné, 16 Isuzu, 9 Ford, 6 non déterminé, 5 Mitsubishi, 3 JAC, 2 Renault, 2 camions, 1 chacun Pontiac/Hino/Mercedes/Suzuki. |
| Désignation | Majuscules sans accents, suppression parenthèses/références, règles lexicales (huiles, filtres, freins, suspension, courroies, etc.) | 519 libellés bruts → 322 désignations normalisées ; les variantes sont listées dans `variantes_brutes` (CSV/JSON). |
| Famille | 11 familles par règles (Forfaits, Tôlerie, Pneus, Freins, Climatisation, Électricité, Vitrage, Vidange/entretien, Suspension, Moteur, Divers) | Somme des lignes pièces/prestations = 66 390 086 FCFA ; **la main-d'œuvre et les lignes TOTAL sont exclues**. |
| `amount` | Champ livré dans `invoices_final.json` | Mélange HT, TTC et net à payer ; voir rapport §7.2. |

### 3.1 Variantes de CA

| Champ | Formule | Total | Nombre de lignes |
|---|---|---:|---:|
| `ca_brut_fcfa` | Σ `amount` | 80 762 177 | 267 |
| `ca_corrige_fcfa` | Σ `amount` avec OLAM/OIM corrigés (0001, 0047, 0266 : 2 054 900 → 713 300) | 76 737 377 | 267 |
| `ca_retenu_estime_fcfa` | `ca_corrige` moins les 6 lignes de doublons résiduels (`0047`, `0266`, `0050`, `0015`, `0259`, `0238`) | 74 400 521 | 261 |

Le chiffre de référence pour la communication est **80 762 177 FCFA**. Les deux autres colonnes sont des retraitements documentés au §7 du rapport ; ne pas les présenter comme officielles sans validation du gérant.

## 4. `analysis_summary.json` — sections

| Clé | Contenu |
|---|---|
| `meta` | Même métadonnées que `client_profiles.json`. |
| `kpis` | 50+ indicateurs (volumes, CA, quantiles, complétude, remises, XML, etc.). |
| `concentration` | Parts top 1/3/5/10/15/20 ; nombre de clients par classe de récurrence ; 26 clients détaillés. |
| `top15` | Table du top 15 (brut + retenu estimé). |
| `clients_recurrents_hors_top15` | 11 clients récurrents hors top 15. |
| `moyenne_mensuelle` | 15 mois observés (nb factures, CA brut) sur `dates[0]`. |
| `vehicules` | KPI véhicules, marques, top plaques, flotte par client, note âge. |
| `catalogue` | `top30`, `familles`, `forfaits_abc` (lignes FINANCIER + forfaits observés), compteurs. |
| `anomalies` | Réconciliation, montants, doublons, dates, numérotation, véhicules, XML/paiement, autres. |
| `clients` | Copie complète des 54 profils classés. |

## 5. CSV

- `clients_ranking.csv` : 54 lignes, colonnes `rang;client;type_probable;nb_factures;nb_proformas;ca_brut_fcfa;ca_corrige_fcfa;ca_retenu_estime_fcfa;part_ca_brut_pct;panier_moyen_fcfa;panier_median_fcfa;min_fcfa;max_fcfa;date_premiere;date_derniere;nb_vehicules;prefixe_numero;exemple_numero`.
- `catalogue_prestations.csv` : 322 lignes, `designation_normalisee;famille;occurrences;nb_factures;quantite_declaree;montant_fcfa;part_montant_items_pct;pu_min;pu_median;pu_max;n_clients;top_clients;variantes_brutes`.
- `vehicules.csv` : plaques récurrentes (≥ 2 factures), nb, CA, clients, marques, période.
- Encodage UTF-8 avec BOM, séparateur point-virgule (ouverture tableur française).

## 6. Limites et pièges à respecter

1. **`amount` n'est pas homogène** : 200 montants = somme des lignes + main-d'œuvre, 62 = total imprimé (net à payer, TTC, HT…), 5 non justifiés. Un panier moyen compare donc des montants parfois HT et parfois TTC/net.
2. **`isProforma` est imparfait** : 131 `true` (42 115 200 FCFA), 136 `false` ; seules 3 factures `true` ont `PROFORMA` dans le chemin, 4 `false` en ont un. Le drapeau est déclenché par la présence du mot dans le XML (souvent un document contenant proforma **et** facture). 131 surestime probablement le nombre réel de proformas.
3. **Doublons** : 94 copies fusionnées sur 361 documents ; 6 lignes résiduelles quasi certaines (2 336 856 FCFA) ; 4 paires proforma/facture probables à lier (pas à fusionner) ; 3 paires même numéro / lignes différentes (numéro réutilisé).
4. **Numérotation non unique** : 36 numéros réutilisés sur 97 factures ; 2 sans numéro.
5. **Fiscalité partielle** : 115 factures sans marqueur ; taux variables ; champs `montantAIR`/`netAPayer` corrompus 14 fois par concaténation. Ne pas sommer ces champs.
6. **Coordonnées** : seulement 6 clients avec identifiants exploitables ; plusieurs blocs XML recopiés du mauvais tiers. `coordonnees: null` = « à confirmer », jamais « absent ».
7. **Paiement** : 126/267 seulement ; mode et délai identiques sur ce sous-ensemble ; ne pas généraliser aux 141 autres.
8. **Dates** : 16 sans date ; 118 multi-dates ; 43 dont `dates[0]` n'est pas la plus ancienne ; 4 factures hors 2026 (2024-2025).
9. **Véhicules** : 124 identifiants bruts ≠ 124 véhicules physiques ; 34 sans immat ; 44/95 kilométrages corrompus ; aucun âge/année de mise en circulation structuré.
10. **Typologie client** : heuristique de nom, pas une donnée légale ; les flags `a_confirmer` priment.

## 7. Exemple de chargement (pseudo-TypeScript)

```ts
type ClientProfil = {
  id: string;
  nom: string;
  type_probable: string;          // à afficher comme "type probable", jamais comme type légal
  type_confiance: "haute" | "moyenne" | "faible";
  nb_factures: number;
  ca_brut_fcfa: number;
  ca_corrige_fcfa: number;
  ca_retenu_estime_fcfa: number;
  part_ca_brut_pct: number;
  panier_moyen_fcfa: number;
  panier_median_fcfa: number;
  date_premiere: string | null;
  date_derniere: string | null;
  top_designations: { designation: string; occurrences: number; montant_fcfa: number }[];
  fiscalite: {
    taux_observes: string[];
    nb_factures_avec_tva: number;
    nb_factures_avec_air: number;
    nb_factures_avec_ir: number;
    remises_taux: Record<string, number>;
  };
  numerotation: { prefixe_observe: string | null; format_dominant: string | null; exemples: string[] };
  paiement: { mode_observe: string | null; delai_observe: string | null; nb_factures_renseignees: number; couverture: string };
  condition_paiement: string;     // "à confirmer (...)" si non renseigné
  coordonnees: { rccm_rc: string | null; nui_statistique: string | null; bp: string | null; telephone: string | null; email: string | null; source: string | null };
  flags: string[];
};
```

**Règle d'affichage recommandée** : afficher `ca_brut_fcfa` avec la mention « total brut du fichier, avant retraitements », et réserver `ca_corrige_fcfa` / `ca_retenu_estime_fcfa` aux vues d'analyse explicitement étiquetées « estimé ». Pour tout champ `null` ou `à confirmer`, afficher « à confirmer » plutôt qu'une valeur par défaut.

## 8. Contrôles de cohérence exécutés

- `Σ amount = 80 762 177` ; `Σ proformas (42 115 200) + Σ non-proformas (38 646 977) = 80 762 177` ; `131 + 136 = 267`.
- `267 + 94 = 361` documents candidats ; `Σ sourceFiles = 361` ; 68 factures multi-sources.
- `76 737 377 − 2 336 856 = 74 400 521` ; `267 − 6 = 261`.
- `Σ top 15 / 80 762 177 = 86,65 %` ; `Σ top 5 = 61,39 %`.
- `1 429 lignes d'articles`, `66 390 086 FCFA`, `322 désignations normalisées` ; `Σ familles = 100 %`.
- Les compteurs détaillés et les listes d'`archiveId` sont dans `analysis_summary.json` (`anomalies`).

Pour toute question sur un chiffre : ouvrir `analysis_summary.json` → la clé correspondante, puis `tools/base_analyse_clients.py` (source du calcul).
