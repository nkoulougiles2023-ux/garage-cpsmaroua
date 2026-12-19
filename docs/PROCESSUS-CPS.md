# Processus CPS Maroua â€” Blueprint de refonte

Document de rÃ©fÃ©rence construit Ã  partir de `CPS01.pdf` (15 pages) et `CPS02.pdf` (3 pages), remis le 02/12/2026. Objectif : remplacer la saisie manuelle par un flux numÃ©rique continu, en conservant la structure et l'identitÃ© des documents officiels CPS.

## 1. Sources analysÃ©es

Les deux PDF sont des scans CamScanner (images, sans texte sÃ©lectionnable). Les 18 pages ont Ã©tÃ© rendues en haute rÃ©solution et analysÃ©es visuellement.

| Source | Pages | Contenu |
|---|---|---|
| `CPS01.pdf` | 1 | Facture NÂ°005/CPS/26 â€” SOLDARITES INTERNATIONAL (rotÃ©e 90Â°) |
| | 2 | Facture NÂ°001/CPS/26 â€” CICR MAROUA, tÃ´lerie/peinture partielle cÃ´tÃ© gauche, Toyota LC |
| | 3 | Facture NÂ°004/OLAM/CPS/26 â€” OLAM CAMEROUN, achat batterie 75Ah, Isuzu |
| | 4 | Facture proforma NÂ°25000100/OIM/CPS/2026 â€” OIM, piÃ¨ces + rÃ©paration Toyota Hilux |
| | 5 | Facture proforma NÂ°002/CPS/1126 â€” PAM, pneus + montage/Ã©quilibrage |
| | 6 | Facture proforma NÂ°0020/ACTION/CPS/26 â€” ACTION CONTRE LA FAIM, rÃ©paration + batterie |
| | 7 | Facture NÂ°0033/CPS/526 â€” SOLEIL TECHNOLOGIES CONSEIL-LUXAN, vidange Toyota Hilux |
| | 8 | Facture proforma NÂ°002/ACMS/CPS/626 â€” ACMS, freins Toyota Hilux |
| | 9 | Facture proforma NÂ°0020/OCHA/CPS/526 â€” OCHA, rÃ©paration Toyota Hard Top, avec infos services |
| | 10 | Facture NÂ°001/CFAO/CPS/1126 â€” CFAO Mobility Cameroun, vidange Pick-up, avec infos services |
| | 11 | Facture NÂ°005/CPS/26 â€” CIMA INTERNATIONAL, vidange Toyota Hilux |
| | 12 | Facture proforma NÂ°002/CPS/726 â€” Association JHIPIEGO Corporation, embrayage Pick-up |
| | 13 | Facture proforma NÂ°0020/CPS/1026 â€” FEICOM, embrayage Toyota Hilux, avec TVA + AIR |
| | 14 | Facture proforma NÂ°0001/CPS/FNE/26 â€” FNE, location vÃ©hicule avec chauffeur |
| | 15 | Facture proforma NÂ°004/PNUD/CPS/1126 â€” PNUD, piÃ¨ces + rÃ©paration Hart Top |
| `CPS02.pdf` | 1 | Fiche de contrÃ´le entrÃ©e vÃ©hicule au garage (manuscrite) |
| | 2 | Bordereau de livraison (HART TOP, service B) |
| | 3 | Rapport d'expertise technique du vÃ©hicule (FEICOM, Toyota Hilux) |

**Absents des piÃ¨ces jointes** : devis client, bon de commande client, facture finale d'un dossier suivi de bout en bout, cachet/signature numÃ©riques. Ces documents sont modÃ©lisÃ©s d'aprÃ¨s la structure des factures/proformas et le processus dÃ©crit par le client.

## 2. IdentitÃ© officielle (en-tÃªte et pied)

### En-tÃªte (banniÃ¨re noire `public/CPS1.png`)

- CENTRE POLYTECHNIQUE DU SAHEL (Sarl)
- GARAGES CPS MAROUA
- PRESTATION DE SERVICES ; FORMATION PROFESSIONNELLE ; COMMERCE GÃ‰NÃ‰RAL ; RÃ‰PARATION AUTOMOBILE
- Logos Toyota et Isuzu + marques automobiles
- BP 313 Maroua-Cameroun â€” TÃ©l. +237 694 44 49 35 / 677 51 43 38
- Email : centrepolytechniquesahel@yahoo.com

### Pied de page lÃ©gal (texte des factures)

> SiÃ¨ge : situÃ© face Stade Municipal BP.131 Maroua-Cameroun - RC/MVR/18/B/063 - Cont : M021812675810Z
> TÃ©l : +237 694 44 49 35 / 677 51 43 38 â€” E-mail : centrepolytechniquesahel@yahoo.com
> NÂ° Compte bancaire : 06 08 0265039 08 SGBC Agence de Maroua
> DÃ©cision NÂ°0031/DT/MINT/SG/DTR/SDPSR/SFCAM du 01/01/13 â€” ArrÃªtÃ© NÂ°009/MINEFOP/SG/DFOP/SDGS/SACD du 24 fÃ©vrier 2011

Certains formulaires (fiche d'entrÃ©e, bordereau) portent ce pied sur une bande noire pleine largeur.

### Bloc signature

- Factures / proformas / devis : Â« J'approuve que toutes ces informations soient exactes : Nom & signature : Â» + signature client.
- Cachet CPS : Â« DIRECTEUR â€” SAIDOU HAMAN Â» (ou Â« LE DIRECTEUR Â»).
- Bordereau de livraison : Â« LE CLIENT Â» (nom + signature) et Â« LE VIGILE Â».

## 3. Flux cible en 7 Ã©tapes

```
1. FICHE D'ENREGISTREMENT
   client + vÃ©hicule + pannes dÃ©clarÃ©es + Ã©tat + accessoires + signatures
        â†“
2. FICHE DE DIAGNOSTIC / EXPERTISE
   identitÃ© vÃ©hicule + mission + pannes constatÃ©es + analyse + recommandations + mÃ©canicien
        â†“
3. DEVIS
   lignes piÃ¨ces / main-d'Å“uvre / fournitures, totaux HT/TVA/retenue, validitÃ©, conditions
        â†“  (client accepte)
4. BON DE COMMANDE
   reÃ§u par email ou en prÃ©sentiel : nÂ°, date, montant, scan, source, validation
        â†“
5. PROFORMA
   facture proforma gÃ©nÃ©rÃ©e depuis le devis validÃ©, infos services rendus
        â†“  (proforma validÃ©e)
6. TRAVAUX
   picklists, piÃ¨ces, interventions ; contrÃ´les qualitÃ© et signatures
        â†“
7. FACTURE + BORDEREAU DE LIVRAISON
   facture finale et BL signÃ© client + vigile ; sortie du vÃ©hicule
```

### RÃ¨gles de transition

| Ã‰tape | Condition d'entrÃ©e | Condition de sortie | RÃ´les |
|---|---|---|---|
| Enregistrement | client + vÃ©hicule identifiÃ©s | fiche complÃ¨te et signÃ©e | RÃ©ception, Admin |
| Expertise | fiche d'enregistrement | rapport d'expertise validÃ© | ContrÃ´leur, Admin, MÃ©canicien |
| Devis | expertise | devis acceptÃ© par le client | Admin, ContrÃ´leur |
| Bon de commande | devis acceptÃ© | BC reÃ§u et rapprochÃ© du devis | Admin, RÃ©ception |
| Proforma | BC reÃ§u | proforma validÃ©e par le client | Admin, ContrÃ´leur |
| Travaux | proforma validÃ©e | piÃ¨ces posÃ©es, travaux terminÃ©s | ContrÃ´leur, Magasinier, Admin |
| Facture + BL | travaux terminÃ©s | facture rÃ©glÃ©e (ou crÃ©ance autorisÃ©e) et BL signÃ© | Admin, ContrÃ´leur |

### NumÃ©rotation proposÃ©e

- Fiche d'enregistrement : `ENR-AAAA-NNN`
- Expertise : `EXP-AAAA-NNN`
- Devis : `DEV-AAAA-NNN`
- Bon de commande : numÃ©ro client conservÃ© (ex. `2400031737`) + rÃ©fÃ©rence interne
- Proforma : format client existant (ex. `NÂ°25000100/OIM/CPS/2026`, `NÂ°001/CPS/CFAO/126`)
- Facture : format client existant
- Bordereau de livraison : `BL-AAAA-NNN`
- Ordre de rÃ©paration : `OR-AAAA-NNN` (existant)

Les formats de facture/proforma doivent rester ceux des profils de facturation dÃ©jÃ  configurÃ©s par client (OLAM, CFAO, FNE, FEICOM, OCHA, PAM, OIM, PNUD, ACMS, JHPIEGO, ACF, CICR, CIMA, autres = standard).

## 4. SpÃ©cification des documents

### 4.1 Fiche d'enregistrement (d'aprÃ¨s CPS02 p.1)

Titre : **FICHE DE CONTRÃ”LE ENTRÃ‰E VÃ‰HICULE AU GARAGE** (corriger Â« ENTRER Â» en Â« ENTRÃ‰E Â»).

En-tÃªte de fiche :
- Date
- Immatriculation
- Marque
- KilomÃ©trage
- Client
- NÂ° DS (dossier/service)

Ã‰tat du vÃ©hicule :
- Pneus AVG / AVD / ARG / ARD : Mauvais / Moyen / Neuf
- Jantes AVG / AVD / ARD / ARG : OK / AbÃ®mÃ©e
- Documents et Ã©quipements : carte grise, assurance, carnet d'entretien, livre de bord, kit de secours, double des clÃ©s, roue de secours (OK / manquant)
- IntÃ©rieur : siÃ¨ge AVG, siÃ¨ge AVD, siÃ¨ge ARG, siÃ¨ge ARD, banquette, moquette, ciel de toit : Propre / RÃ©parer / Nettoyer
- Ã‰lÃ©ments abÃ®mÃ©s (cases Ã  cocher) :
  - PC AV, PC AR, capot, aile AVG, porte AVG, porte ARG, aile ARG, aile ARD, aile AVD, bas de caisse, rÃ©troviseur G, rÃ©troviseur D, lunette ARR
  - coffre, porte AVD, porte ARD, calandre, toit ouvrant, balais essuie-glace, toit panoramique, phare AV, antibrouillard, optique AR, vitre AV, vitre AR
- Commentaire / objet de valeur dans le vÃ©hicule
- Niveau de carburant : RÃ©serve / 1/4 / 1/2 / 3/4 / Plein
- RÃ©ceptionniste (nom + signature), Chauffeur (nom + signature), Responsable garage (nom + signature)

Champs ajoutÃ©s (exigÃ©s par le client) :
- CivilitÃ©, nom/prÃ©nom, tÃ©lÃ©phone, email, adresse du client
- Type de vÃ©hicule, modÃ¨le, NÂ° chÃ¢ssis, date de 1re mise en circulation, carburant
- **Pannes dÃ©clarÃ©es par le client** (texte libre)
- **Autres informations complÃ©mentaires** (texte libre)
- Service / section d'atelier concernÃ©
- KilomÃ©trage, niveau de carburant

### 4.2 Fiche de diagnostic / expertise (d'aprÃ¨s CPS02 p.3)

Titre : **RAPPORT D'EXPERTISE TECHNIQUE DU VÃ‰HICULE**

- Date, client
- Formule d'introduction : Â« Nous avons l'honneur de vous rendre compte de nos opÃ©rations d'expertise menÃ©es dans le cadre de la mission que vous nous avez confiÃ©e et qui concerne le vÃ©hicule dont les caractÃ©ristiques suivent. Â»
- IdentitÃ© du vÃ©hicule : Marque, ModÃ¨le, Immatriculation, Date 1re mise en circulation, KilomÃ©trage compteur, NumÃ©ro chÃ¢ssis, Carburant
- **MISSION** : expertise du vÃ©hicule ; problÃ¨me(s) constatÃ©(s) (liste)
- **Analyse et commentaires**
- **Recommandations** : remplacer et rÃ©parer les piÃ¨ces dÃ©fectueusesâ€¦
- MÃ©canicien (nom + signature), Chef de garage (signature/cachet)
- Champs ajoutÃ©s : diagnostic par section (tÃ´lerie, soudure, Ã©lectricitÃ©, poids lourds, poids lÃ©gers), piÃ¨ces Ã  remplacer proposÃ©es, main-d'Å“uvre estimÃ©e (heures), prioritÃ©, date de validation.

### 4.3 Devis (modÃ¨le commercial unique, d'aprÃ¨s structure facture)

Titre : **DEVIS NÂ° DEV-AAAA-NNN** â€” mÃªme modÃ¨le PDF que la facture (voir [`docs/MODELE-DEVIS-FACTURE.md`](MODELE-DEVIS-FACTURE.md)).
- Date, validitÃ© (ex. 30 jours), client, tÃ©lÃ©phone, email
- VÃ©hicule : marque, immatriculation, chÃ¢ssis, kilomÃ©trage
- Objet / motif
- Tableau : NÂ°, DÃ©signation, RÃ©fÃ©rences, QtÃ©, PU, Remise %, Prix total
- Totaux : Montant HT, TVA 19,25 %, AIR 5,5 % / IR 2,2 % / IR 5,5 % selon formule client, TTC, Net Ã  payer
- Montant en lettres
- Conditions : validitÃ©, dÃ©lai d'exÃ©cution, garantie, mode de paiement, piÃ¨ces d'origine
- Signature client Â« Bon pour accord Â» + date + signature
- Cachet et signature CPS

### 4.4 Bon de commande

Les trois bons de commande CFAO Mobility transmis par la responsable (07/10, 13/10 et 28/10/2026) sont analysÃ©s dans [`docs/EXEMPLES-BC-CFAO.md`](EXEMPLES-BC-CFAO.md).

L'application reprend dÃ©sormais leur structure :
- nÂ° de commande client, date de commande, source (e-mail / prÃ©sentiel) ;
- code fournisseur, code magasin, utilisateur/demandeur ;
- **NÂ° d'OR client** distinct de notre `OR-AAAA-NNN` ;
- VIN et immatriculation ;
- adresse de livraison ;
- ligne unique : rÃ©fÃ©rence, dÃ©signation, quantitÃ©, unitÃ©, coÃ»t unitaire, montant HT ;
- TVA et total TTC ;
- date de signature et scan/PDF du BC joint ;
- un **accusÃ© de rÃ©ception CPS** reprend ces champs dans le PDF.

Le BC client reste le document source (scan joint). L'accusÃ© CPS est gÃ©nÃ©rÃ© pour tracer la rÃ©ception et le rapprochement avec le devis.


### 4.5 Proforma (mÃªme modÃ¨le que devis/facture)

Titre : **FACTURE PROFORMA NÂ° â€¦**
- MÃªme structure que la facture : client, DOIT, vÃ©hicule, lignes, totaux, montant en lettres, signature.
- Mention Â« ArrÃªtÃ© la prÃ©sente facture PROFORMA Ã  la somme de â€¦ Â».
- Deux variantes observÃ©es :
  - **Tableau simple** : RÃ©fÃ©rence / DÃ©signation / QtÃ© / PU / Prix total (OLAM, OIM, PNUD, JHPIEGO)
  - **Avec informations services rendus** : Net Ã  payer, mode de paiement, date limite, date d'entrÃ©e, date de sortie, total heures (PAM, OCHA, CFAO)
- Les totaux dÃ©pendent de la formule client : STANDARD, IR_NET, TTC_AIR, TVA_IR, TVA_AIR_NET, HT_SERVICES.

### 4.6 Facture (mÃªme modÃ¨le que devis/proforma)

Titre : **FACTURE NÂ° â€¦**
- Client / DOIT (pour les sociÃ©tÃ©s : raison sociale, RC, NIU, etc.)
- VÃ©hicule : marque, immatriculation, chÃ¢ssis, kilomÃ©trage
- Objet / prestation
- NumÃ©ro de bon de commande (ex. Â« NÂ°BC 2400031737 Â»)
- Tableau des lignes (piÃ¨ces, main-d'Å“uvre, remise, heures)
- Totaux selon formule client
- Montant en lettres : Â« ArrÃªtÃ© la prÃ©sente facture Ã  la somme de : â€¦ CFA Â»
- Â« J'approuve que toutes ces informations soient exactes : Nom & signature : Â»
- Cachet/signature du directeur
- Pied de page lÃ©gal

### 4.7 Bordereau de livraison (d'aprÃ¨s CPS02 p.2)

Titre : **BORDEREAU DE LIVRAISON**
- Date (Ã  droite)
- Paragraphe : Â« Le vÃ©hicule, marque [MARQUE] IMM : [IMMATRICULATION] CH : [CHÃ‚SSIS] Ã©tait dans notre garage pour [SERVICE]. Ã€ cet effet nous avons rÃ©parÃ© et achetÃ© les piÃ¨ces suivantes : Â»
- Tableau : RÃ©fÃ©rences | DÃ©signations | QtÃ© (sans prix)
- Ligne Â« MAIN D'Å’UVRE Â» avec rÃ©fÃ©rence Â« // Â»
- Â« AprÃ¨s rÃ©paration nous avons rien remarquÃ© comme dÃ©faut. Â» (ou observations)
- Formule de courtoisie
- Signatures : LE CLIENT (nom + signature), LE VIGILE
- Cachet CPS
- Pied de page noir

## 5. ModÃ¨le de donnÃ©es cible (Prisma)

Ã€ ajouter / Ã©tendre sans casser l'existant :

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

BonCommande (existant, Ã©tendu)
  + dateBon, source, objet, devisId
  conserve fichier scan/PDF et statut

BordereauLivraison (1:1 OR)
  numero, date, service, lignes Json, observation, clientNom,
  signatureClient, signatureVigile, statut, createdById
```

## 6. RÃ¨gles mÃ©tier

- Un dossier ne passe Ã  l'Ã©tape suivante que si la prÃ©cÃ©dente est complÃ¨te et validÃ©e.
- Le devis doit Ãªtre acceptÃ© avant le bon de commande ; le BC doit Ãªtre reÃ§u et rapprochÃ© du devis avant la proforma.
- La proforma doit Ãªtre validÃ©e avant le dÃ©marrage des travaux.
- La facture reprend les lignes du devis/proforma et les piÃ¨ces rÃ©ellement posÃ©es ; tout Ã©cart doit Ãªtre justifiÃ©.
- Le bordereau de livraison liste uniquement les piÃ¨ces et la main-d'Å“uvre rÃ©ellement livrÃ©es, sans prix.
- Les signatures (client, rÃ©ceptionniste, chauffeur, responsable, mÃ©canicien, chef de garage, vigile) sont capturÃ©es ou tÃ©lÃ©versÃ©es et horodatÃ©es.
- Aucune donnÃ©e client ou vÃ©hicule ne doit Ãªtre ressaisie : le dossier est la source unique, les documents se prÃ©remplissent.
- Les documents gÃ©nÃ©rÃ©s sont archivÃ©s et numÃ©rotÃ©s ; toute rÃ©gÃ©nÃ©ration conserve la version prÃ©cÃ©dente (historique).
- RÃ´les :
  - RÃ©ceptionniste : enregistrement, BC, BL.
  - ContrÃ´leur : expertise, validation devis/proforma, qualitÃ©.
  - Magasinier : piÃ¨ces, stock, BL.
  - Admin : toutes Ã©tapes, tarifs, profils de facturation.
  - Client : consultation, signature, paiement.

## 7. Ã‰carts et questions Ã  confirmer avec le client

1. Le **devis** doit-il porter la mention TVA/retenue de la sociÃ©tÃ© ou rester un document interne ? (le modÃ¨le proposÃ© reprend les totaux du profil client)
2. Le **bon de commande** doit-il Ãªtre un document gÃ©nÃ©rÃ© par CPS ou uniquement un scan du BC client ? (proposÃ© : scan + fiche de rÃ©ception)
3. Le **bordereau de livraison** doit-il inclure la main-d'Å“uvre sans prix (comme CPS02) ou seulement les piÃ¨ces ? (proposÃ© : piÃ¨ces + main-d'Å“uvre, sans prix)
4. Les **signatures** doivent-elles Ãªtre capturÃ©es Ã  l'Ã©cran (tactile) ou tÃ©lÃ©versÃ©es depuis un scan ? (proposÃ© : les deux)
5. Faut-il conserver les **cartes grises** et piÃ¨ces jointes client dans le dossier ? (proposÃ© : oui, piÃ¨ces jointes)
6. Les **profils de facturation** existants (OLAM, CFAO, FNE, FEICOM, OCHA, PAM, OIM, PNUD, ACMS, JHPIEGO, ACF, CICR, CIMA, standard) restent la rÃ©fÃ©rence pour les proformas/factures.

## 8. Plan de rÃ©alisation

| Ã‰tape | Livrable |
|---|---|
| 1 | Blueprint + analyse des 18 pages (ce document) |
| 2 | SchÃ©ma Prisma + migration (dossier, fiches, devis, BL, Ã©tapes) |
| 3 | Moteur documents CPS : en-tÃªte/pied + fiches + devis + BC + proforma + facture + BL |
| 4 | Server actions + rÃ¨gles de transition + gardes de rÃ´le |
| 5 | Espace Â« Dossiers Â» : stepper 7 Ã©tapes, formulaires, aperÃ§u et impression |
| 6 | Reprise des dossiers existants, tests Playwright, recette avec le client, dÃ©ploiement |

### Interface du dossier : onglets par document

Lâ€™espace dossier est organisÃ© en onglets reprenant le flow officiel :

`Fiche de renseignement â†’ Diagnostic / expertise â†’ Devis â†’ Bon de commande â†’ Proforma â†’ Travaux / facture â†’ Livraison`.

- Chaque onglet affiche uniquement le formulaire ou le document de lâ€™Ã©tape.
- La fiche de renseignement peut Ãªtre complÃ©tÃ©e ou corrigÃ©e via **Modifier la fiche** ; les informations alimentent lâ€™expertise et les documents suivants.
- Les tÃ¢ches autorisÃ©es contrÃ´lent lâ€™affichage des boutons dâ€™action dans chaque onglet.
- Le stepper supÃ©rieur reste visible pour situer le dossier dans le processus.
---

## 9. IntÃ©gration de lâ€™archive BASE et expertise structurÃ©e (19/12/2026)

- **Clients & historique** : `/clients` et `/clients/[id]` donnent accÃ¨s aux 54 clients importÃ©s de lâ€™archive, 109 vÃ©hicules, 261 factures historiques (74 400 521 FCFA) et 27 tarifs de rÃ©fÃ©rence. Lâ€™archive est isolÃ©e dans `ArchiveFacture` (hors comptabilitÃ© courante). Voir `docs/base/INTEGRATION-BASE.md` et `docs/base/ANALYSE-CLIENTS.md`.
- **Onglet 2 â€” Expertise technique** : le rapport dâ€™expertise est dÃ©sormais distinct de la fiche de renseignement et structurÃ© par organe (carrosserie, intÃ©rieur, Ã©clairage, pneumatiques, freinage, suspension, transmission, moteur, essai routier, conclusion, signatures). PDF : `/api/pdf/processus/expertise/[id]`.
- **Fiche de diagnostic atelier** : document sÃ©parÃ© (type dâ€™intervention, tÃ¢ches et heures, accessoires entrÃ©e/sortie, outils, contrÃ´le final, rÃ©ception finale). PDF : `/api/pdf/processus/diagnostic/[id]`.
- **NumÃ©rotation** : placeholders `{mm}` / `{m}` ajoutÃ©s ; ex. `{seq4}/{prefixe}/CPS/{mm}{yy}` â†’ `0044/CFAO/CPS/526`.
- **Profils de facturation** : presets UNHCR, SolidaritÃ©s ; CFAO passÃ© en STANDARD (majoritÃ© NET = HT dans lâ€™archive) ; FEICOM en TVA 19,25 % + AIR 5,5 % ; guide `/facturation-modeles` actualisÃ©.
- **Tarifs** : 27 lignes de `FINANCIER.docx` importÃ©es (`TarifReference`) et visibles dans `/clients`.

