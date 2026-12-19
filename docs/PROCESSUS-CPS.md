# Processus CPS Maroua — Blueprint de refonte

Document de référence construit à partir de `CPS01.pdf` (15 pages) et `CPS02.pdf` (3 pages), remis le 02/12/2026. Objectif : remplacer la saisie manuelle par un flux numérique continu, en conservant la structure et l'identité des documents officiels CPS.

## 1. Sources analysées

Les deux PDF sont des scans CamScanner (images, sans texte sélectionnable). Les 18 pages ont été rendues en haute résolution et analysées visuellement.

| Source | Pages | Contenu |
|---|---|---|
| `CPS01.pdf` | 1 | Facture N°005/CPS/26 — SOLDARITES INTERNATIONAL (rotée 90°) |
| | 2 | Facture N°001/CPS/26 — CICR MAROUA, tôlerie/peinture partielle côté gauche, Toyota LC |
| | 3 | Facture N°004/OLAM/CPS/26 — OLAM CAMEROUN, achat batterie 75Ah, Isuzu |
| | 4 | Facture proforma N°25000100/OIM/CPS/2026 — OIM, pièces + réparation Toyota Hilux |
| | 5 | Facture proforma N°002/CPS/1126 — PAM, pneus + montage/équilibrage |
| | 6 | Facture proforma N°0020/ACTION/CPS/26 — ACTION CONTRE LA FAIM, réparation + batterie |
| | 7 | Facture N°0033/CPS/526 — SOLEIL TECHNOLOGIES CONSEIL-LUXAN, vidange Toyota Hilux |
| | 8 | Facture proforma N°002/ACMS/CPS/626 — ACMS, freins Toyota Hilux |
| | 9 | Facture proforma N°0020/OCHA/CPS/526 — OCHA, réparation Toyota Hard Top, avec infos services |
| | 10 | Facture N°001/CFAO/CPS/1126 — CFAO Mobility Cameroun, vidange Pick-up, avec infos services |
| | 11 | Facture N°005/CPS/26 — CIMA INTERNATIONAL, vidange Toyota Hilux |
| | 12 | Facture proforma N°002/CPS/726 — Association JHIPIEGO Corporation, embrayage Pick-up |
| | 13 | Facture proforma N°0020/CPS/1026 — FEICOM, embrayage Toyota Hilux, avec TVA + AIR |
| | 14 | Facture proforma N°0001/CPS/FNE/26 — FNE, location véhicule avec chauffeur |
| | 15 | Facture proforma N°004/PNUD/CPS/1126 — PNUD, pièces + réparation Hart Top |
| `CPS02.pdf` | 1 | Fiche de contrôle entrée véhicule au garage (manuscrite) |
| | 2 | Bordereau de livraison (HART TOP, service B) |
| | 3 | Rapport d'expertise technique du véhicule (FEICOM, Toyota Hilux) |

**Absents des pièces jointes** : devis client, bon de commande client, facture finale d'un dossier suivi de bout en bout, cachet/signature numériques. Ces documents sont modélisés d'après la structure des factures/proformas et le processus décrit par le client.

## 2. Identité officielle (en-tête et pied)

### En-tête (bannière noire `public/CPS1.png`)

- CENTRE POLYTECHNIQUE DU SAHEL (Sarl)
- GARAGES CPS MAROUA
- PRESTATION DE SERVICES ; FORMATION PROFESSIONNELLE ; COMMERCE GÉNÉRAL ; RÉPARATION AUTOMOBILE
- Logos Toyota et Isuzu + marques automobiles
- BP 313 Maroua-Cameroun — Tél. +237 694 44 49 35 / 677 51 43 38
- Email : centrepolytechniquesahel@yahoo.com

### Pied de page légal (texte des factures)

> Siège : situé face Stade Municipal BP.131 Maroua-Cameroun - RC/MVR/18/B/063 - Cont : M021812675810Z
> Tél : +237 694 44 49 35 / 677 51 43 38 — E-mail : centrepolytechniquesahel@yahoo.com
> N° Compte bancaire : 06 08 0265039 08 SGBC Agence de Maroua
> Décision N°0031/DT/MINT/SG/DTR/SDPSR/SFCAM du 01/01/13 — Arrêté N°009/MINEFOP/SG/DFOP/SDGS/SACD du 24 février 2011

Certains formulaires (fiche d'entrée, bordereau) portent ce pied sur une bande noire pleine largeur.

### Bloc signature

- Factures / proformas / devis : « J'approuve que toutes ces informations soient exactes : Nom & signature : » + signature client.
- Cachet CPS : « DIRECTEUR — SAIDOU HAMAN » (ou « LE DIRECTEUR »).
- Bordereau de livraison : « LE CLIENT » (nom + signature) et « LE VIGILE ».

## 3. Flux cible en 7 étapes

```
1. FICHE D'ENREGISTREMENT
   client + véhicule + pannes déclarées + état + accessoires + signatures
        ↓
2. FICHE DE DIAGNOSTIC / EXPERTISE
   identité véhicule + mission + pannes constatées + analyse + recommandations + mécanicien
        ↓
3. DEVIS
   lignes pièces / main-d'œuvre / fournitures, totaux HT/TVA/retenue, validité, conditions
        ↓  (client accepte)
4. BON DE COMMANDE
   reçu par email ou en présentiel : n°, date, montant, scan, source, validation
        ↓
5. PROFORMA
   facture proforma générée depuis le devis validé, infos services rendus
        ↓  (proforma validée)
6. TRAVAUX
   picklists, pièces, interventions ; contrôles qualité et signatures
        ↓
7. FACTURE + BORDEREAU DE LIVRAISON
   facture finale et BL signé client + vigile ; sortie du véhicule
```

### Règles de transition

| Étape | Condition d'entrée | Condition de sortie | Rôles |
|---|---|---|---|
| Enregistrement | client + véhicule identifiés | fiche complète et signée | Réception, Admin |
| Expertise | fiche d'enregistrement | rapport d'expertise validé | Contrôleur, Admin, Mécanicien |
| Devis | expertise | devis accepté par le client | Admin, Contrôleur |
| Bon de commande | devis accepté | BC reçu et rapproché du devis | Admin, Réception |
| Proforma | BC reçu | proforma validée par le client | Admin, Contrôleur |
| Travaux | proforma validée | pièces posées, travaux terminés | Contrôleur, Magasinier, Admin |
| Facture + BL | travaux terminés | facture réglée (ou créance autorisée) et BL signé | Admin, Contrôleur |

### Numérotation proposée

- Fiche d'enregistrement : `ENR-AAAA-NNN`
- Expertise : `EXP-AAAA-NNN`
- Devis : `DEV-AAAA-NNN`
- Bon de commande : numéro client conservé (ex. `2400031737`) + référence interne
- Proforma : format client existant (ex. `N°25000100/OIM/CPS/2026`, `N°001/CPS/CFAO/126`)
- Facture : format client existant
- Bordereau de livraison : `BL-AAAA-NNN`
- Ordre de réparation : `OR-AAAA-NNN` (existant)

Les formats de facture/proforma doivent rester ceux des profils de facturation déjà configurés par client (OLAM, CFAO, FNE, FEICOM, OCHA, PAM, OIM, PNUD, ACMS, JHPIEGO, ACF, CICR, CIMA, autres = standard).

## 4. Spécification des documents

### 4.1 Fiche d'enregistrement (d'après CPS02 p.1)

Titre : **FICHE DE CONTRÔLE ENTRÉE VÉHICULE AU GARAGE** (corriger « ENTRER » en « ENTRÉE »).

En-tête de fiche :
- Date
- Immatriculation
- Marque
- Kilométrage
- Client
- N° DS (dossier/service)

État du véhicule :
- Pneus AVG / AVD / ARG / ARD : Mauvais / Moyen / Neuf
- Jantes AVG / AVD / ARD / ARG : OK / Abîmée
- Documents et équipements : carte grise, assurance, carnet d'entretien, livre de bord, kit de secours, double des clés, roue de secours (OK / manquant)
- Intérieur : siège AVG, siège AVD, siège ARG, siège ARD, banquette, moquette, ciel de toit : Propre / Réparer / Nettoyer
- Éléments abîmés (cases à cocher) :
  - PC AV, PC AR, capot, aile AVG, porte AVG, porte ARG, aile ARG, aile ARD, aile AVD, bas de caisse, rétroviseur G, rétroviseur D, lunette ARR
  - coffre, porte AVD, porte ARD, calandre, toit ouvrant, balais essuie-glace, toit panoramique, phare AV, antibrouillard, optique AR, vitre AV, vitre AR
- Commentaire / objet de valeur dans le véhicule
- Niveau de carburant : Réserve / 1/4 / 1/2 / 3/4 / Plein
- Réceptionniste (nom + signature), Chauffeur (nom + signature), Responsable garage (nom + signature)

Champs ajoutés (exigés par le client) :
- Civilité, nom/prénom, téléphone, email, adresse du client
- Type de véhicule, modèle, N° châssis, date de 1re mise en circulation, carburant
- **Pannes déclarées par le client** (texte libre)
- **Autres informations complémentaires** (texte libre)
- Service / section d'atelier concerné
- Kilométrage, niveau de carburant

### 4.2 Fiche de diagnostic / expertise (d'après CPS02 p.3)

Titre : **RAPPORT D'EXPERTISE TECHNIQUE DU VÉHICULE**

- Date, client
- Formule d'introduction : « Nous avons l'honneur de vous rendre compte de nos opérations d'expertise menées dans le cadre de la mission que vous nous avez confiée et qui concerne le véhicule dont les caractéristiques suivent. »
- Identité du véhicule : Marque, Modèle, Immatriculation, Date 1re mise en circulation, Kilométrage compteur, Numéro châssis, Carburant
- **MISSION** : expertise du véhicule ; problème(s) constaté(s) (liste)
- **Analyse et commentaires**
- **Recommandations** : remplacer et réparer les pièces défectueuses…
- Mécanicien (nom + signature), Chef de garage (signature/cachet)
- Champs ajoutés : diagnostic par section (tôlerie, soudure, électricité, poids lourds, poids légers), pièces à remplacer proposées, main-d'œuvre estimée (heures), priorité, date de validation.

### 4.3 Devis (modèle commercial unique, d'après structure facture)

Titre : **DEVIS N° DEV-AAAA-NNN** — même modèle PDF que la facture (voir [`docs/MODELE-DEVIS-FACTURE.md`](MODELE-DEVIS-FACTURE.md)).
- Date, validité (ex. 30 jours), client, téléphone, email
- Véhicule : marque, immatriculation, châssis, kilométrage
- Objet / motif
- Tableau : N°, Désignation, Références, Qté, PU, Remise %, Prix total
- Totaux : Montant HT, TVA 19,25 %, AIR 5,5 % / IR 2,2 % / IR 5,5 % selon formule client, TTC, Net à payer
- Montant en lettres
- Conditions : validité, délai d'exécution, garantie, mode de paiement, pièces d'origine
- Signature client « Bon pour accord » + date + signature
- Cachet et signature CPS

### 4.4 Bon de commande

Les trois bons de commande CFAO Mobility transmis par la responsable (07/10, 13/10 et 28/10/2026) sont analysés dans [`docs/EXEMPLES-BC-CFAO.md`](EXEMPLES-BC-CFAO.md).

L'application reprend désormais leur structure :
- n° de commande client, date de commande, source (e-mail / présentiel) ;
- code fournisseur, code magasin, utilisateur/demandeur ;
- **N° d'OR client** distinct de notre `OR-AAAA-NNN` ;
- VIN et immatriculation ;
- adresse de livraison ;
- ligne unique : référence, désignation, quantité, unité, coût unitaire, montant HT ;
- TVA et total TTC ;
- date de signature et scan/PDF du BC joint ;
- un **accusé de réception CPS** reprend ces champs dans le PDF.

Le BC client reste le document source (scan joint). L'accusé CPS est généré pour tracer la réception et le rapprochement avec le devis.


### 4.5 Proforma (même modèle que devis/facture)

Titre : **FACTURE PROFORMA N° …**
- Même structure que la facture : client, DOIT, véhicule, lignes, totaux, montant en lettres, signature.
- Mention « Arrêté la présente facture PROFORMA à la somme de … ».
- Deux variantes observées :
  - **Tableau simple** : Référence / Désignation / Qté / PU / Prix total (OLAM, OIM, PNUD, JHPIEGO)
  - **Avec informations services rendus** : Net à payer, mode de paiement, date limite, date d'entrée, date de sortie, total heures (PAM, OCHA, CFAO)
- Les totaux dépendent de la formule client : STANDARD, IR_NET, TTC_AIR, TVA_IR, TVA_AIR_NET, HT_SERVICES.

### 4.6 Facture (même modèle que devis/proforma)

Titre : **FACTURE N° …**
- Client / DOIT (pour les sociétés : raison sociale, RC, NIU, etc.)
- Véhicule : marque, immatriculation, châssis, kilométrage
- Objet / prestation
- Numéro de bon de commande (ex. « N°BC 2400031737 »)
- Tableau des lignes (pièces, main-d'œuvre, remise, heures)
- Totaux selon formule client
- Montant en lettres : « Arrêté la présente facture à la somme de : … CFA »
- « J'approuve que toutes ces informations soient exactes : Nom & signature : »
- Cachet/signature du directeur
- Pied de page légal

### 4.7 Bordereau de livraison (d'après CPS02 p.2)

Titre : **BORDEREAU DE LIVRAISON**
- Date (à droite)
- Paragraphe : « Le véhicule, marque [MARQUE] IMM : [IMMATRICULATION] CH : [CHÂSSIS] était dans notre garage pour [SERVICE]. À cet effet nous avons réparé et acheté les pièces suivantes : »
- Tableau : Références | Désignations | Qté (sans prix)
- Ligne « MAIN D'ŒUVRE » avec référence « // »
- « Après réparation nous avons rien remarqué comme défaut. » (ou observations)
- Formule de courtoisie
- Signatures : LE CLIENT (nom + signature), LE VIGILE
- Cachet CPS
- Pied de page noir

## 5. Modèle de données cible (Prisma)

À ajouter / étendre sans casser l'existant :

```
enum EtapeProcessus {
  ENREGISTREMENT
  EXPERTISE
  DEVIS
  BON_COMMANDE
  PROFORMA
  TRAVAUX
  FACTURE
  LIVRAISON
  CLOTURE
}

enum StatutDevis { BROUILLON, ENVOYE, ACCEPTE, REFUSE, EXPIRE }
enum SourceBonCommande { EMAIL, PRESENTIEL }
enum StatutBordereau { BROUILLON, SIGNE, LIVRE }

OrdreReparation.etape EtapeProcessus @default(ENREGISTREMENT)
  + ficheEnregistrement, ficheExpertise, devis, bordereauLivraison

FicheEnregistrement (1:1 OR)
  numero, dateEntree, client snapshot, vehicule snapshot, pannesDeclarees,
  etatPneus/etatJantes/documents/interieur/elementsAbimes (Json), niveauCarburant,
  commentaires, objetsValeur, receptionnisteNom, chauffeurNom, responsableGarageNom,
  signatures, createdById

FicheExpertise (1:1 OR)
  numero, date, client snapshot, vehicule snapshot, mission, problemesConstates,
  analyse, recommandations, piecesAProposer (Json), heuresEstimees, priorite,
  mecanicienNom, signatures, createdById

Devis (1:1 OR)
  numero, date, validiteJours, statut, objet, notes, conditions,
  tvaPourcent, retenuePourcent, libelleRetenue, totaux, signature client, decisionAt
  lignes DevisLigne[]

DevisLigne
  ordre, type (PIECE, MAIN_OEUVRE, FOURNITURE, SERVICE), designation,
  reference, quantite, unite, prixUnitaire, remisePourcent, heures, montant

BonCommande (existant, étendu)
  + dateBon, source, objet, devisId
  conserve fichier scan/PDF et statut

BordereauLivraison (1:1 OR)
  numero, date, service, lignes Json, observation, clientNom,
  signatureClient, signatureVigile, statut, createdById
```

## 6. Règles métier

- Un dossier ne passe à l'étape suivante que si la précédente est complète et validée.
- Le devis doit être accepté avant le bon de commande ; le BC doit être reçu et rapproché du devis avant la proforma.
- La proforma doit être validée avant le démarrage des travaux.
- La facture reprend les lignes du devis/proforma et les pièces réellement posées ; tout écart doit être justifié.
- Le bordereau de livraison liste uniquement les pièces et la main-d'œuvre réellement livrées, sans prix.
- Les signatures (client, réceptionniste, chauffeur, responsable, mécanicien, chef de garage, vigile) sont capturées ou téléversées et horodatées.
- Aucune donnée client ou véhicule ne doit être ressaisie : le dossier est la source unique, les documents se préremplissent.
- Les documents générés sont archivés et numérotés ; toute régénération conserve la version précédente (historique).
- Rôles :
  - Réceptionniste : enregistrement, BC, BL.
  - Contrôleur : expertise, validation devis/proforma, qualité.
  - Magasinier : pièces, stock, BL.
  - Admin : toutes étapes, tarifs, profils de facturation.
  - Client : consultation, signature, paiement.

## 7. Écarts et questions à confirmer avec le client

1. Le **devis** doit-il porter la mention TVA/retenue de la société ou rester un document interne ? (le modèle proposé reprend les totaux du profil client)
2. Le **bon de commande** doit-il être un document généré par CPS ou uniquement un scan du BC client ? (proposé : scan + fiche de réception)
3. Le **bordereau de livraison** doit-il inclure la main-d'œuvre sans prix (comme CPS02) ou seulement les pièces ? (proposé : pièces + main-d'œuvre, sans prix)
4. Les **signatures** doivent-elles être capturées à l'écran (tactile) ou téléversées depuis un scan ? (proposé : les deux)
5. Faut-il conserver les **cartes grises** et pièces jointes client dans le dossier ? (proposé : oui, pièces jointes)
6. Les **profils de facturation** existants (OLAM, CFAO, FNE, FEICOM, OCHA, PAM, OIM, PNUD, ACMS, JHPIEGO, ACF, CICR, CIMA, standard) restent la référence pour les proformas/factures.

## 8. Plan de réalisation

| Étape | Livrable |
|---|---|
| 1 | Blueprint + analyse des 18 pages (ce document) |
| 2 | Schéma Prisma + migration (dossier, fiches, devis, BL, étapes) |
| 3 | Moteur documents CPS : en-tête/pied + fiches + devis + BC + proforma + facture + BL |
| 4 | Server actions + règles de transition + gardes de rôle |
| 5 | Espace « Dossiers » : stepper 7 étapes, formulaires, aperçu et impression |
| 6 | Reprise des dossiers existants, tests Playwright, recette avec le client, déploiement |

### Interface du dossier : onglets par document

L’espace dossier est organisé en onglets reprenant le flow officiel :

`Fiche de renseignement → Diagnostic / expertise → Devis → Bon de commande → Proforma → Travaux / facture → Livraison`.

- Chaque onglet affiche uniquement le formulaire ou le document de l’étape.
- La fiche de renseignement peut être complétée ou corrigée via **Modifier la fiche** ; les informations alimentent l’expertise et les documents suivants.
- Les tâches autorisées contrôlent l’affichage des boutons d’action dans chaque onglet.
- Le stepper supérieur reste visible pour situer le dossier dans le processus.

---

## 9. Intégration de l’archive BASE et expertise structurée (19/12/2026)

- **Clients & historique** : `/clients` et `/clients/[id]` donnent accès aux 54 clients importés de l’archive, 109 véhicules, 261 factures historiques (74 400 521 FCFA) et 27 tarifs de référence. L’archive est isolée dans `ArchiveFacture` (hors comptabilité courante). Voir `docs/base/INTEGRATION-BASE.md` et `docs/base/ANALYSE-CLIENTS.md`.
- **Onglet 2 — Expertise technique** : le rapport d’expertise est désormais distinct de la fiche de renseignement et structuré par organe (carrosserie, intérieur, éclairage, pneumatiques, freinage, suspension, transmission, moteur, essai routier, conclusion, signatures). PDF : `/api/pdf/processus/expertise/[id]`.
- **Fiche de diagnostic atelier** : document séparé (type d’intervention, tâches et heures, accessoires entrée/sortie, outils, contrôle final, réception finale). PDF : `/api/pdf/processus/diagnostic/[id]`.
- **Numérotation** : placeholders `{mm}` / `{m}` ajoutés ; ex. `{seq4}/{prefixe}/CPS/{mm}{yy}` → `0044/CFAO/CPS/526`.
- **Profils de facturation** : presets UNHCR, Solidarités ; CFAO passé en STANDARD (majorité NET = HT dans l’archive) ; FEICOM en TVA 19,25 % + AIR 5,5 % ; guide `/facturation-modeles` actualisé.
- **Tarifs** : 27 lignes de `FINANCIER.docx` importées (`TarifReference`) et visibles dans `/clients`.
