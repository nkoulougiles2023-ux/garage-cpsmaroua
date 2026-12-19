# Intégration de l’archive BASE dans l’application CPS

**Date :** 19 décembre 2026  
**Archive source :** `BASE/` (536 documents Word, 323 Mo, non versionnée dans Git)  
**Rapports associés :** [`ANALYSE-CLIENTS.md`](ANALYSE-CLIENTS.md) · [`DONNEES-STRUCTUREES.md`](DONNEES-STRUCTUREES.md)

---

## 1. Ce qui a été chargé dans la base de données

| Objet | Quantité | Détail |
|---|---:|---|
| Clients importés | **54** | Comptes clients créés ou enrichis (CFAO existait déjà) ; le total base est de 65 comptes avec les comptes historiques/test. |
| Véhicules | **109 importés** | Parmi 122 véhicules en base ; les fiches clients affichent 112 véhicules (109 importés + 3 véhicules CFAO déjà présents). 120 regroupements de plaques/châssis, 10 doublons de plaque fusionnés. |
| Factures historiques | **261** | Archive dédupliquée et nettoyée : 136 factures + 125 proformas. Montant retenu : **74 400 521 FCFA**. |
| Tarifs de référence | **27** | Extraits de `FINANCIER.docx` (entretien A/B/C et pièces courantes). |
| Lignes d’articles | ~1 400 | Désignation, référence, quantité, PU, remise, total, heures, tâche associée. |

### Modèles ajoutés (`prisma/schema.prisma`)

- **`ArchiveFacture`** : archive historique séparée de la comptabilité courante (`Facture`, `Paiement`) pour ne pas fausser les créances, le CA ou les relances. Champs : `reference` (`HIST-FAC-0001`…), client, véhicule, numéro source, date, montant HT/TVA/AIR/IR, main-d’œuvre, objet, proforma, lignes JSON, fichiers sources, nombre de doublons.
- **`TarifReference`** : catalogue de prix de référence (catégorie, désignation, référence, prix unitaire, source).
- **`Client`** : `importeBase`, `sourceBase`, `informationsBase` (statistiques et repères issus de l’archive) + les champs de profil de facturation existants.
- **`FicheExpertise`** : champs du rapport d’expertise et de la fiche de diagnostic atelier (voir § 3).
- Migration : `prisma/migrations/20261219093000_base_archive_expertise/`.

> Les données ont été appliquées sur la base Supabase partagée (dev = production). Le build Vercel n’exécute pas les migrations : elles sont déjà appliquées ; la migration SQL est conservée pour les environnements futurs.

### Nouvelles pages

- **`/clients`** — « Clients & historique » : KPI de l’archive (CA, factures, clients, véhicules), recherche, tableau clients, profils de facturation, et grille des 27 tarifs de référence.
- **`/clients/[id]`** — fiche client : coordonnées, mode de facturation observé, KPI, prestations fréquentes, véhicules suivis, historique des factures avec lignes dépliables et fichiers sources.
- Accès : ADMIN, CONTRÔLEUR, RECEPTIONNISTE par défaut ; page ajoutée au catalogue de permissions (`/clients`, groupe « Dossiers »).
- Sidebar : entrée **« Clients & historique »**.

### Corrections de données appliquées

| Traitement | Impact |
|---|---:|
| 376 documents de facture/proforma → 267 factures uniques (94 copies fusionnées) | 267 lignes |
| Retrait de 6 doublons résiduels (même véhicule, mêmes lignes, même montant ou même numéro) | −6 lignes, −2 336 856 FCFA |
| Correction de l’erreur OLAM `HIST-FAC-0001` : 2 054 900 → 713 300 FCFA (double comptage TOTAL PIECE / TOTAL GENERAL) | −1 341 600 FCFA |
| **Archive retenue pour la base** | **261 factures · 74 400 521 FCFA** |

Les montants de l’archive restent des montants **tels que documentés**, avec des assiettes fiscales hétérogènes (HT, net après AIR/IR, TTC selon les modèles). Ils ne remplacent pas les factures du circuit courant. Les anomalies restantes (contradictions internes de 7 documents, 16 dates estimées depuis la date de fichier, 43 factures sans véhicule rapproché, numéros réutilisés) sont détaillées dans [`ANALYSE-CLIENTS.md`](ANALYSE-CLIENTS.md) § 7.

### Coordonnées et profils

- **Coordonnées** : seules les coordonnées CFAO étaient complètes et fiables. Les autres clients importés portent un téléphone technique `NR-<CODE>` et un badge **« Téléphone à confirmer »** ; aucun numéro n’a été inventé. Les e-mails, NUI/RCCM et adresses sont renseignés uniquement lorsqu’ils étaient attestés dans les factures.
- **Profils de facturation** : construits à partir des factures réelles (mode facture/proforma, préfixe, numérotation, TVA, AIR/IR, services rendus, paiement, délai, mentions DOIT). Le détail par client est consultable sur `/clients/[id]`.

---

## 2. Ce que l’archive a appris sur le fonctionnement commercial

- **Hiérarchie** : UNHCR (50 factures, 16,0 M), CFAO (54, 11,7 M), OIM (11, 8,8 M), ACF (28, 8,0 M), OLAM (15, 5,1 M), CICR (6, 3,7 M), FEICOM (12, 3,5 M), OCHA (4, 2,5 M), etc. — le top 10 concentre 78 % du CA brut.
- **Proformas** : 131 proformas sur 267 documents (49 %) ; de nombreux clients ONG fonctionnent en **proforma** avant facture définitive (ACF, OIM, OCHA, PAM, PNUD, Solidarités, etc.).
- **Numérotation** : les factures réelles utilisent un suffixe **mois + année** (`526` = mai 2026, `1026` = octobre 2026) et parfois 4 chiffres (`0044/CFAO/CPS/526`). Le générateur supporte désormais `{mm}` et `{m}` en plus de `{seq4}`, `{prefixe}`, `{yy}`, `{yyyy}`.
- **CFAO** : dans l’archive, la majorité des factures ne subit **aucune retenue** (NET = HT) ; les mentions AIR 5,5 % / IR 2,2 % varient selon le bon de commande. Le preset CFAO a été passé en **STANDARD** (et non plus IR 2,2 % systématique), avec les bonnes mentions DOIT (BP 1217 DLA, NUI M 097100000634, RCCM RC/DLA/1987B/4060, tél. 233 50 64 00 / 233 42 64 10).
- **UNHCR** : nouveau preset (ONG, préfixe UNHCR, services rendus, sans retenue par défaut ; IR 2,2 % ponctuelle possible).
- **Solidarités International** : nouveau preset proforma + IR 2,2 %.
- **FEICOM** : TVA 19,25 % + AIR 5,5 %, NET = HT − AIR ; **OLAM** : TTC/AIR 5,5 % ; **FNE** : TVA 19,25 % + IR 5,5 % ; **ACF** : proforma + attestation de services faits ; **OCHA/PAM** : proforma + services rendus.
- **Mode de paiement et délai** : imprimés sur 126 factures — « Virement bancaire / Orange money / Cash », « 1 mois ». Renseignés dans les profils correspondants ; non généralisés aux clients qui ne les mentionnent pas.
- **Remises** : 72 factures avec un pourcentage, dont 71 à **15 %** (surtout UNHCR et CFAO) ; les autres valeurs du champ sont des montants, pas des pourcentages.
- **Prestations récurrentes** : main-d’œuvre, graisse, filtres à huile/gasoil/air/pollen, liquides de refroidissement et lave-glace, huile moteur, silentblocs, nécessaires de boulonnerie, roulements, etc. Les 27 tarifs de `FINANCIER.docx` sont chargés et consultables dans `/clients` (à valider avant usage dans un devis : il n’y a pas d’affectation A/B/C fiable dans le document source).
- **Parc** : 109 véhicules rattachés, majoritairement Toyota (Hilux, Land Cruiser, HARD TOP, Prado, HiAce), Ford Ranger, Isuzu, Renault camion, etc. Les plaques récurrentes et les flottes par client sont visibles dans les fiches clients.

---

## 3. Refonte de la fiche d’expertise

L’expertise n’est plus un simple formulaire « mission / problème / analyse ». Elle est désormais **une fiche technique séparée et structurée**, calquée sur le rapport papier `RAPPORT D EXPERTISE VIHICULE ITD 26121.docx` et la fiche de travail `fiche de travail aladj 4.xlsx` :

### 3.1 Rapport d’expertise technique

Champs ajoutés à `FicheExpertise` (tous optionnels pour compatibilité avec les anciens dossiers) :

- **Identité** : puissance fiscale, n° moteur, type de véhicule, couleur, date de 1re mise en circulation.
- **Mission / observations / analyse** (existants).
- **Examen par organe** : carrosserie, équipements/intérieur, feux et signalisation, pneumatiques, freinage, suspension, transmission, compartiment moteur.
- **Essai routier**, **recommandations**, **conclusions**, **priorité**, **heures estimées**, **mécanicien**.
- Signatures : **mécanicien** et **chef de garage**.

Le PDF `/api/pdf/processus/expertise/[id]` reprend le titre officiel, l’identité du véhicule, la mission, l’analyse, les sections par organe, les recommandations, les conclusions et les deux signatures. Il se présente sur 2 pages A4 avec en-tête et pied de page CPS.

### 3.2 Fiche de diagnostic atelier — fiche de travail CPS

Deuxième document **distinct**, généré depuis le même dossier :

- type d’intervention (Maintenance / Réparation / Accident / Pneu / Autres) ;
- **tâches effectuées** (description + heures, lignes ajoutables) ;
- accessoires du véhicule, outils, radio VHF, cric, auto-radio, clé moteur ;
- accessoires à l’entrée / à la sortie ;
- prochain rendez-vous / contrôle ;
- réception finale (partenaire/chauffeur, date, signature) et signature du chef de garage.

PDF : `/api/pdf/processus/diagnostic/[id]` → « FICHE DE DIAGNOSTIC — FICHE DE TRAVAIL CPS ». Il est ajouté à la colonne « Documents du dossier ».

### 3.3 Interface

- Onglet renommé **« Expertise technique »** (numéro 2).
- Deux cartes dans l’onglet : **Rapport d’expertise technique** et **Fiche de diagnostic atelier**.
- Boutons `PDF rapport`, `PDF diagnostic`, `Modifier`.
- Les deux fiches sont modifiables et enregistrées par la même action ; **modifier une expertise déjà validée ne fait plus régresser l’étape du dossier** (correction apportée au passage).
- Les champs existants des anciens dossiers restent affichés ; les nouveaux champs vides affichent « Non renseigné ».

---

## 4. Autres automatismes / corrections livrés

- **Numérotation mensuelle** : `{mm}`, `{m}` ajoutés à `genererNumeroFacturePourClient` ; les presets CFAO, UNHCR, ACF, OLAM, FEICOM, OCHA, Solidarités utilisent `{mm}{yy}`.
- **Presets de facturation** : ajout UNHCR et Solidarités ; CFAO corrigé ; alias ACF/UNHCR ; guide de `/facturation-modeles` mis à jour avec les constats de l’archive.
- **Pages clients & historique** + tarifs.
- **Correction antérieure conservée** : paiement d’un picklist autorisé avant la facture finale (évite le blocage circulaire picklist/facture), déjà présente dans les modifications locales.
- **Tarifs** : 27 lignes de `FINANCIER.docx` importées dans `TarifReference`, affichées dans `/clients`.

---

## 5. Limites et informations à compléter (honnêteté des données)

1. **Téléphones / e-mails / contacts** : 47 clients sans coordonnées fiables ; seuls CFAO a un téléphone réel. Les placeholders `NR-…` sont volontairement visibles pour ne pas inventer.
2. **NUI / RCCM / BP** : à confirmer pour la plupart (les blocs XML sont parfois recopiés du mauvais client ; ne pas les utiliser sans contrôle).
3. **Paiements réels** : aucune archive de règlement ; l’historique ne dit pas ce qui reste dû. Les 261 factures sont donc dans une archive, pas dans les créances courantes.
4. **Exercices / dates** : 16 dates estimées depuis la date de fichier ; 4 factures antérieures à 2026.
5. **Montants** : assiettes hétérogènes ; 7 documents présentent plusieurs totaux contradictoires ; voir le rapport d’analyse.
6. **Forfaits A/B/C** : le document `FINANCIER.docx` ne donne pas la composition A/B/C ; seuls les tarifs unitaires et le forfait d’intervention annuelle de 10 000 FCFA sont exploitables.
7. **Liens documentaires** : les 3 devis, 12 BC et BL ne sont pas reliés de façon fiable aux factures dans l’archive ; les liens devis→BC→proforma→facture existent déjà dans le processus courant pour les nouveaux dossiers.
8. **Liste du personnel et checklist qualité** : présentes dans l’archive (`LISTE PERSONNEL CPS.docx`, `doc.docx`) et analysées dans le rapport ; pas encore transformées en référentiels/écrans dédiés.

---

## 6. Vérifications effectuées

- `npx tsc --noEmit` : OK.
- `npm run build` : OK (route `/clients` et `/clients/[id]` incluses).
- Base : 54 clients importés, 109 véhicules importés, 261 archives, 27 tarifs ; somme archive **74 400 521 FCFA** ; contrôle `HIST-FAC-0001` = 713 300.
- UI : `/clients` et fiche UNHCR chargées, sans erreur console ; formulaire d’expertise enrichi testé sur le dossier de test OR-2026-011 (sauvegarde des nouvelles sections + tâches, étape restée à LIVRAISON).
- PDF : rapport d’expertise 2 pages et fiche de diagnostic 1 page générés et contrôlés visuellement.
- Production : vérifications faites après déploiement (voir rapport de livraison / réponse).
