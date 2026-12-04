# Exemples de bons de commande CFAO Mobility — exploitation

PDF transmis par la responsable : `20261119092651213.pdf` (3 pages, scan RICOH). Trois bons de commande client CFAO Mobility Cameroun destinés à Garages CPS Maroua.

## 1. BC du 07/10/2026 — UNHCR Kousseri

| Champ | Valeur |
|---|---|
| Émetteur | CFAO MOBILITY CAMEROON — ASP DIVERS / CMR |
| N° de commande | 202610…0744 (partiellement masqué par l’agrafe) |
| Date commande | 07/10/2026 |
| Code fournisseur | 14481 |
| Code magasin | B01_MAIN |
| Utilisateur | Agathe Sesarine HENDJEU |
| N° d’OR client | WO0057656 |
| VIN | JTEEB71JX0F007157 |
| Immatriculation | IT25523 |
| Adresse livraison | CFAO Mobility Cameroun, B.P. 1217, Douala-Cameroun |
| Référence | SUB0002 |
| Désignation | REMPL. PLAQUETTES ET GARNITURE DE FREIN. VIDANGE AVEC REMPL. FILTRES. RÉVISION CLIM SUIVANT DEVIS Q-S-000717 DU 25/09/2026 OR57656 TRAVAUX UNHCR KOUSSERI |
| Quantité / unité | 1,00 UNIT |
| Coût unitaire | 469 340,00 FCFA |
| Montant HT | 469 340,00 FCFA |
| TVA | 90 348,00 FCFA |
| Total TTC | 559 688,00 FCFA |
| Signature | Cachet + date 07 OCT 2026 |

## 2. BC du 13/10/2026 — vidange

| Champ | Valeur |
|---|---|
| N° de commande | 202610…0950 |
| Date commande | 13/10/2026 |
| Code fournisseur | 14481 |
| Code magasin | B01_MAIN |
| Utilisateur | Agathe Sesarine HENDJEU |
| N° d’OR client | WO0058341 |
| VIN | JTEBR9FJ60K340191 |
| Immatriculation | CH340191 |
| Référence | SUB0002 |
| Désignation | VIDANGE MOTEUR AVEC REMPLACEMENT FILTRES SUIVANT DEVIS N°0001/CFAO/CPS/26 OR58341 DU 05/09/2026 |
| Quantité / unité | 1,00 UNIT |
| Coût unitaire / HT | 102 831,00 FCFA |
| TVA | 19 795,00 FCFA |
| TTC | 122 626,00 FCFA |
| Signature | Cachet + date 15 OCT 2026 |

## 3. BC du 28/10/2026 — station service

| Champ | Valeur |
|---|---|
| N° de commande | 202610…11682 |
| Date commande | 28/10/2026 |
| Code fournisseur | 14481 |
| Code magasin | B01_MAIN |
| Utilisateur | Agathe Sesarine HENDJEU |
| N° d’OR client | WO0061260 |
| VIN | JTELB71J008059377 |
| Immatriculation | CH059377 |
| Référence | SUB0002 |
| Désignation | STATION SERVICE SUIVANT DEVIS Q-S-054938 DU 27/10/2026 OR61260 |
| Quantité / unité | 1,00 UNIT |
| Coût unitaire / HT | 131 391,00 FCFA |
| TVA | 25 293,00 FCFA |
| TTC | 156 684,00 FCFA |
| Signature | « C’est André YOGBAG », chef d’atelier CFAO Mobility, cachet + date 30 OCT 2026 |

## Enseignements pour l’application

Les bons de commande client CFAO contiennent des champs que notre premier formulaire ne capturait pas :

- numéro de commande client, date de commande, source (e-mail / présentiel) ;
- code fournisseur, code magasin, utilisateur/demandeur ;
- **N° d’OR client** distinct de notre `OR-AAAA-NNN` ;
- VIN et immatriculation ;
- adresse de livraison ;
- une ligne unique : référence, désignation, quantité, unité, coût unitaire, montant HT ;
- TVA 19,25 % et total TTC ;
- date de signature et scan/cachet du BC.

Ces champs ont été ajoutés à `BonCommande` et au formulaire du dossier CPS. Le PDF « Accusé de réception de bon de commande » reprend cette structure et le scan du BC peut être joint.

## Points à confirmer

- Les trois BC sont destinés à des véhicules qui ne sont pas encore dans notre base (`IT25523`, `CH340191`, `CH059377`) ; faut-il les importer comme dossiers historiques ?
- Les numéros de commande sont partiellement illisibles à cause de l’agrafe ; les originaux ou les e-mails CFAO permettraient de les saisir exactement.
- Le BC page 1 mentionne « TRAVAUX UNHCR KOUSSERI » : confirmer le client final et l’adresse de facturation.
- Le BC page 3 porte la signature du chef d’atelier CFAO ; conserver le scan original comme preuve.

## Import dans l’application — 04/12/2026

Les trois BC ont été importés comme **dossiers historiques** :

| BC client | Dossier CPS créé | Véhicule | Étape |
|---|---|---|---|
| WO0057656 (IT25523) | OR-2026-009 | TOYOTA — modèle à confirmer, VIN JTEEB71JX0F007157 | Bon de commande |
| WO0058341 (CH340191) | OR-2026-007 | TOYOTA — modèle à confirmer, VIN JTEBR9FJ60K340191 | Bon de commande |
| WO0061260 (CH059377) | OR-2026-008 | TOYOTA — modèle à confirmer, VIN JTELB71J008059377 | Bon de commande |

- **Client créé** : CFAO MOBILITY CAMEROON, Z.I. Bonabéri B.P. 1217 Douala, `mobilitycm@cfao.com`, téléphone `233 50 64 00`.
- **Véhicules créés** avec leur immatriculation et VIN exacts ; le **modèle n’est pas indiqué sur les BC**, il est donc marqué « À CONFIRMER (import BC CFAO) » jusqu’à validation.
- **Bons de commande liés** aux dossiers, avec N° OR client, VIN, immatriculation, fournisseur, magasin, utilisateur, ligne, HT/TVA/TTC et date de signature.
- Les numéros de commande CFAO partiellement masqués par l’agrafe ont été saisis avec une référence interne provisoire (`202610070744`, `202610130950`, `2026102811682`) et signalés dans les notes ; ils restent **modifiables** dans le dossier.
- Les étapes antérieures (fiche d’enregistrement, expertise, devis) **ne sont pas fournies** : l’espace dossier affiche un avertissement « Dossier historique importé ».
- Les montants des BC incluent la **TVA 19,25 %** ; le profil de facturation CFAO existant applique l’**IR 2,2 %**. Les BC historiques conservent leurs montants réels ; la règle de facturation CFAO devra être confirmée avant d’émettre une proforma/facture depuis ces dossiers.