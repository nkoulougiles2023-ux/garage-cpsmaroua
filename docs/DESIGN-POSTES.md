# Postes métier — réception et contrôle (fiches 01 à 13)

**Date :** 20 décembre 2026  
**Pages :** `/reception/dashboard` (rôle RECEPTIONNISTE) · `/controleur` (rôle CONTROLEUR)  
**Principe :** chaque poste ne voit que les fiches qui lui reviennent, dans l’ordre du dossier papier CPS.

---

## 1. Répartition demandée par le gérant

| Fiche | Document | Poste | Écran / action |
|---|---|---|---|
| **01** | Fiche de contrôle d’entrée véhicule | **Réception** | `/dossiers/nouveau` · `/dossiers/[id]/fiche` · PDF `fiche-enregistrement` |
| **02** | Rapport d’expertise technique | **Réception** | Dossier → onglet 02 · PDF `expertise` |
| **03** | Fiche de diagnostic atelier | **Réception** | Dossier → onglet 02 (carte 03) · PDF `diagnostic` |
| **04** | Devis client | **Contrôle** | Dossier → onglet 04 · PDF `devis` |
| **05** | Accusé de réception bon de commande | **Contrôle** | Dossier → onglet 05 · PDF `bon-commande` |
| **06** | Facture proforma | **Contrôle** | Dossier → onglet 06 · PDF `proforma` |
| **07** | Facture du processus | **Contrôle** | Dossier → onglet 07 · PDF `processus/facture` |
| **08** | Bordereau de livraison | **Contrôle** | Dossier → onglet 08 · PDF `bordereau-livraison` |
| **09** | Ordre de réparation | **Réception** | `/ordres` · `/ordres/[id]` · PDF `or` |
| **10** | Bon de sortie pièces (picklist) | **Réception** | `/picklists` · `/picklists/nouveau` (création) · PDF `picklist` |
| **11** | Fiche de clôture | **Contrôle** | `/ordres/[id]` → clôture · PDF `cloture` |
| **12** | Facture historique | **Contrôle** | `/factures` · PDF `facture` (modèle historique) |
| **13** | Attestation de services faits | **Contrôle** | `/factures` → Attestation · PDF `attestation` |

Le poste **réception** affiche uniquement les fiches **01, 02, 03, 09, 10** ; le poste **contrôle** uniquement **04, 05, 06, 07, 08, 11, 12, 13**. Les autres numéros ne figurent plus dans les registres, les priorités ou les titres de ces deux tableaux de bord.

---

## 2. Les deux postes

Les deux pages reprennent le langage du cockpit ADMIN (bandeau forêt, grille fine, chiffres tabulaires) sans dupliquer son contenu :

1. **Bandeau de poste** — rôle, périmètre de fiches, horloge de Maroua, date, bouton **Actualiser**, 4 repères réels, action principale.
2. **À traiter maintenant** — uniquement les fiches en attente, avec le numéro de fiche, le nombre, le dossier concerné et un lien direct vers l’étape (`/dossiers/[id]?onglet=…`). Si tout est à jour, un état calme le dit.
3. **Vos fiches** — un registre numéroté (01 → 10 ou 04 → 13) ; chaque ligne porte : nombre de documents, ce qui reste à établir, les deux derniers documents avec lien PDF, et les actions utiles.
4. **Clients récents** (réception uniquement) — coordonnées, véhicules, bouton **Modifier**.
5. **Contrôles atelier** (contrôle, seulement si présent) — picklists à signer et entrées de stock à valider, pour ne pas perdre ces validations existantes.

### Données réelles (20/12/2026)

- Réception : 7 dossiers actifs, **6 fiches 01 à établir** (dossiers créés avant le parcours officiel ou importés CFAO), 4 expertises à établir, 0 picklist à suivre ; 5 fiches 01 déjà émises ; 7 OR actifs (4 en enregistrement, 3 en bon de commande).
- Contrôle : 4 devis établis, 7 BC client, 7 factures au registre, 4 factures en attente dont **35 000 FCFA restant dû**, 4 BL, 3 clôtures, 1 attestation disponible ; aucune fiche 04 à 12 en attente.
- Les fiches 02/03 ne sont pas des modules séparés : elles vivent dans l’onglet **02 · Expertise & diagnostic** du dossier. Les liens des postes ouvrent directement cet onglet.

---

## 3. Fiche 01 : autocomplétion et suggestions

Dans `/dossiers/nouveau` et `/dossiers/[id]/fiche` (mode création/édition de la fiche 01) :

### Clients existants
- Dès **2 caractères** dans le nom ou le téléphone, recherche débouncée (260 ms) → jusqu’à 8 suggestions : nom lisible, téléphone, e-mail, plaques des véhicules.
- Un clic remplit nom, prénom, téléphone, e-mail, adresse et mémorise le client (`clientId`).
- Un bandeau confirme « Client existant sélectionné — les modifications mettront à jour sa fiche », avec **Détacher** pour repartir sur une nouvelle fiche client.
- En édition, l’autocomplétion est désactivée pour ne pas réaffecter un dossier existant à un autre client.

### Immatriculation
- Dès 2 caractères, recherche débouncée (300 ms) par plaque, marque, modèle ou client ; les plaques sont comparées **normalisées** (espaces, tirets et accents ignorés) : `UN028168` reconnaît `UN 028168`.
- Correspondance exacte → remplissage automatique de **marque, modèle, type, n° de châssis** et de **tout le client rattaché** (nom, prénom, téléphone, e-mail, adresse, `clientId`), avec message « Véhicule reconnu… ».
- Sinon, la liste des véhicules proches s’affiche ; un clic sur **Préremplir** applique la même fiche.
- Le dossier enregistré met à jour le véhicule existant (y compris son client) ou crée le véhicule ; l’OR, la fiche 01 et les pannes sont générés dans la même action.

### Mise à jour d’un client
- Bouton **Modifier** sur chaque client récent du poste réception → dialogue (nom, prénom, téléphone, e-mail, adresse).
- Action serveur `modifierClient` (permission **`client.modifier`**, nouvelle clé du catalogue, rôles par défaut ADMIN / RECEPTIONNISTE / CONTROLEUR) ; téléphone unique contrôlé ; erreurs par champ.
- La mise à jour synchronise le client, **les fiches 01 et les rapports d’expertise** du client (téléphone, e-mail, adresse pour la fiche 01 ; nom pour l’expertise). Les documents déjà imprimés ne sont pas modifiés.
- Après enregistrement, le poste se recharge sur la section clients (`#clients`) pour relire les données serveur ; la ligne n’est jamais servie depuis un cache local.
- La fiche 01 reste aussi modifiable par le réceptionniste via **Modifier la fiche** dans le dossier ; les deux chemins écrivent dans les mêmes tables.

### Fiche 01 manquante sur un dossier existant
- 6 dossiers actifs n’avaient pas de fiche 01. `modifierFicheEnregistrement` crée désormais la fiche si elle est absente (numéro généré, `createdById` conservé), au lieu de renvoyer une erreur.
- L’onglet 01 du dossier affiche **Établir la fiche 01** ; la fiche s’ouvre préremplie depuis le client et le véhicule de l’OR.
- Le poste réception expose cette tâche en priorité n° 01.

---

## 4. Signatures retirées (réceptionniste, client, chauffeur)

**Principe :** la signature est apposée **à la main sur l’exemplaire imprimé**. L’application ne capture plus et n’imprime plus d’image de signature pour ces trois rôles. Les blocs de signature restent présents sur les PDF **sans image** (filet + nom), pour servir de zone de signature manuscrite.

| Élément | Avant | Après |
|---|---|---|
| Fiche 01 — réceptionniste, chauffeur | deux pads + images dans le PDF | pads supprimés ; lignes vierges sur le PDF |
| Fiche 01 — responsable garage | pad + image | **conservé** (pas concerné par la demande) |
| OR 09 — chauffeur | pad, impression bloquée sans signature, image PDF | pad retiré, impression toujours possible, ligne vierge |
| Picklist 10 — chauffeur | image issue de l’OR | ligne vierge ; la signature contrôleur + admin reste requise pour imprimer |
| Diagnostic 03 — réception finale partenaire | pad + image | pad supprimé ; ligne vierge ; chef de garage conservé |
| Devis 04 / Proforma 06 / Facture 07 / Facture historique 12 | signature client éventuelle | ligne client vierge ; directeur conservé |
| BC 05 | ligne client | ligne client (déjà vierge) |
| BL 08 | signature client possible | ligne client vierge ; vigile conservé |
| Bordereau de sortie (créance) | image chauffeur | ligne client vierge ; directeur conservé |
| Clôture 11 / Attestation 13 | signatures contrôleur / admin | **inchangées** |

Autres effets :
- `enregistrerBordereau` ne dépend plus des signatures : le BL enregistré passe à **LIVRE** (au lieu de rester `BROUILLON` faute de capture), l’OR passe `CLOTURE` / `LIVRAISON` comme avant.
- `accepterDevis` n’enregistre plus de signature client ; le devis passe `ACCEPTE` et le dossier à `BON_COMMANDE`.
- Aucune migration : les colonnes historiques restent en base, les anciennes images sont simplement ignorées par l’interface et les PDF. Les nouvelles fiches sont créées avec `signatureReceptionniste = null`, `signatureChauffeur = null`.
- Les signatures **responsable garage, mécanicien, chef de garage, contrôleur, administrateur, vigile** restent numériques et inchangées.

---

## 5. Permissions et navigation ajustées

| Clé | Avant | Après |
|---|---|---|
| `client.modifier` | — | **nouvelle** : ADMIN, RECEPTIONNISTE, CONTROLEUR |
| `dossier.expertise` | ADMIN, CONTROLEUR | **ADMIN, RECEPTIONNISTE** |
| `picklist.creer` | ADMIN, CONTROLEUR | **ADMIN, RECEPTIONNISTE, CONTROLEUR** |
| `/picklists/nouveau` | ADMIN, CONTROLEUR | **ADMIN, RECEPTIONNISTE, CONTROLEUR** |
| `dossier.bc` | ADMIN, RECEPTIONNISTE, CONTROLEUR | **ADMIN, CONTROLEUR** |
| `dossier.devis.accepter` | ADMIN, CONTROLEUR, RECEPTIONNISTE | **ADMIN, CONTROLEUR** |
| `dossier.bordereau` | ADMIN, RECEPTIONNISTE, MAGASINIER | **ADMIN, CONTROLEUR, MAGASINIER** |

- Gardes serveur alignées : `enregistrerExpertise`, `createPicklist`, `enregistrerBonCommande`, `accepterDevis`, `enregistrerBordereau`.
- **Aucune permission explicite n’était stockée** sur les comptes (vérifié : `permissions = {}` pour les 5 comptes) : les valeurs par défaut ci-dessus s’appliquent immédiatement. Un administrateur peut toujours les surcharger depuis `/utilisateurs`.
- Le menu réception n’affiche plus « Bons de commande » ; l’ancien parcours `/reception/nouveau` redirige vers `/dossiers/nouveau` (il créait un OR sans fiche 01).
- Les numéros des onglets du dossier et des cartes correspondent désormais aux fiches : `01`, `02`, `04`, `05`, `06`, `07`, `08`, et `Fiche 09` sur l’OR.
- Le bouton **Nouvelle fiche 01** des OR et des postes pointe vers `/dossiers/nouveau`.

---

## 6. Preuves de vérification

- `npx tsc --noEmit` : OK.
- Playwright desktop 1440×1050 et mobile 390×844 :
  - réception : h1 `Poste réception.`, 5 lignes `01,02,03,09,10`, 2 priorités, 0 erreur console, 0 débordement ;
  - contrôle : h1 `Poste contrôle.`, 8 lignes `04,05,06,07,08,11,12,13`, 0 erreur console, 0 débordement.
- Autocomplétion : test réel sur le client `giles` (suggestions nom + téléphone) et la plaque `UN028168` → T.L.C 2013, châssis, client `pc hcr`, téléphone remplis.
- E2E sur données temporaires **supprimées après test** : création `TEST AUTOCOMPLETE` → suggestions → fiche 01 + OR-2026-015 + pannes → véhicule rattaché au bon client (adresse modifiée) → modification client via le dialogue → suppression de la fiche → recréation de la fiche 01 depuis le dossier. Toutes les données de test ont été supprimées (OR, véhicule, client, fiche).
- PDF : `/api/pdf/or/OR-014` et fiche 01 OR-014 répondent 200, `application/pdf`. Impression OR accessible sans signature chauffeur.
- Accès : réceptionniste → `/picklists/nouveau` OK ; `/reception/nouveau` → `/dossiers/nouveau` ; onglet expertise accessible via `?onglet=expertise`.
- Voir aussi le scan anti-slop et le triage : [`docs/AUDIT-UNSLOP.md`](AUDIT-UNSLOP.md).

### Captures

`docs/dashboard/apercus/` : `poste-reception-fold.png`, `poste-reception-fiches.png`, `poste-controleur-fold.png`, `poste-controleur-fiches.png`, `poste-reception-mobile.png`, `poste-controleur-mobile.png`, `autocomplete-clients.png`, `autocomplete-vehicule.png`, `fiche-01-a-etablir.png`. Captures de la version en production : `prod-poste-reception-fold.png`, `prod-poste-controleur-fold.png`, `prod-poste-reception-fiches.png`, `prod-poste-controleur-fiches.png`, `prod-poste-reception-mobile.png`.

---

## 7. Fichiers touchés

| Fichier | Rôle |
|---|---|
| `src/app/(app)/reception/dashboard/page.tsx` | Poste réception (5 fiches) |
| `src/app/(app)/controleur/page.tsx` | Poste contrôle (8 fiches) |
| `src/lib/queries/postes.ts` | Agrégats fiches, priorités, clients, factures |
| `src/app/postes.css` | Bandeau de poste, registre numéroté, priorités, suggestions |
| `src/components/postes/poste-hero.tsx` | Horloge, actualisation, repères |
| `src/components/postes/fiche-registre.tsx` | Ligne de fiche, actions, documents récents |
| `src/components/postes/client-edit-dialog.tsx` | Mise à jour client |
| `src/components/postes/clients-recents.tsx` | Liste clients du poste, mise à jour de la ligne |
| `src/lib/utils/nom-client.ts` | Nom lisible sans répétition prénom/nom |
| `src/components/processus/nouveau-dossier-form.tsx` | Autocomplétion client / plaque, signatures retirées, fiche 01 pour OR existant |
| `src/lib/actions/reception-suggestions.ts` | Actions serveur de suggestions (clients, véhicules) |
| `src/lib/actions/clients.ts` | `modifierClient`, synchronisation des fiches |
| `src/lib/actions/processus.ts` | `clientId`, fiche 01 si absente, signatures retirées, BL `LIVRE` |
| `src/lib/actions/picklists.ts`, `src/lib/permissions.ts` | Accès réception aux fiches 02/03/10 |
| `src/lib/pdf/**` | Lignes de signature manuelles (plus d’images pour réceptionniste/client/chauffeur) |
| `src/components/processus/**`, `src/app/(app)/ordres/[id]/page.tsx` | Numérotation des fiches, onglet par URL, signatures chauffeur retirées |
| `src/app/(app)/reception/nouveau/page.tsx` | Redirection vers `/dossiers/nouveau` |
| `src/components/layout/{header,sidebar}.tsx` | Titres et menu alignés |

---

## 8. Limites et suite

- Les fiches 02/03 restent saisies dans le dossier (pas de formulaire autonome) ; les liens `?onglet=expertise` ouvrent directement la bonne zone.
- La création de la fiche 01 pour un OR existant est accessible via le dossier ; les 6 dossiers concernés peuvent ainsi être complétés sans attendre.
- L’ancien composant `OrdreActions` (signature chauffeur) et `StepClient/StepVehicle` ne sont plus utilisés ; ils restent dans le dépôt pour référence, sans route active.
- Les statuts de BL historiques `BROUILLON` restent visibles tels quels ; seuls les nouveaux enregistrements passent à `LIVRE`.
- Le scan unslop n’est pas un audit complet de performance ; aucun profilage n’a été fait.
