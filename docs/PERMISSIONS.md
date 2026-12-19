# Attribution des tâches et fonctionnalités aux employés

## Où ?

**Utilisateurs → bouton « Permissions »** sur la fiche de chaque employé.

L’administrateur peut ouvrir ou fermer :

- **les pages et fonctionnalités** : quels écrans l’employé voit dans la barre latérale et peut ouvrir ;
- **les tâches** : quelles actions métier il peut réellement exécuter (créer un dossier, valider une expertise, établir un devis, enregistrer un BC, valider une proforma, facturer, livrer une picklist, encaisser, etc.).

Le bouton **« Droits du rôle »** remet les valeurs par défaut du rôle de base.

## Principe

- Le **rôle** (Réceptionniste, Contrôleur, Magasinier…) donne un socle de droits.
- L’administrateur peut **accorder** une page ou une tâche supplémentaire, ou **retirer** une page/tâche normalement autorisée.
- Les droits personnalisés sont stockés dans `User.permissions` sous la forme :
  ```json
  {
    "pages": { "/factures": true, "/dossiers": false },
    "actions": { "dossier.facture": true }
  }
  ```
- Le compte **ADMIN** conserve tous les droits ; les pages **Utilisateurs** et **Paramètres** ne sont pas attribuables à un employé.
- Une page accordée hors rôle doit souvent être accompagnée de la tâche correspondante pour être réellement utile. Exemple : accorder `/factures` à un réceptionniste ne suffit pas pour qu’il établisse une facture ; il faut aussi cocher la tâche **Établir la facture finale**.

## Application réelle

Les permissions ne sont pas seulement visuelles :

1. **Layout de l’application** : une URL saisie directement est bloquée si la page n’est pas autorisée (redirection `/non-autorise`).
2. **Barre latérale** : les pages refusées disparaissent ; les pages accordées hors rôle apparaissent.
3. **Server actions** : chaque action critique vérifie la permission de tâche en base. Un bouton caché ou une requête forgée ne suffit pas.
4. **Lectures de page** : les server actions qui alimentent une page accordée vérifient aussi cette page, pour qu’une page ouverte hors rôle fonctionne correctement.
5. **Formulaire dossier** : les boutons d’expertise, devis, BC, proforma, facture et bordereau sont masqués lorsque la tâche correspondante n’est pas autorisée.

## Pages et tâches principales

### Pages

Pilotage, réception, dossiers processus, ordres de réparation, véhicules, picklists, magasin (inventaire, entrée, mouvements, alertes), commandes boutique, bons de commande, modèles de facturation, factures, paiements, recouvrement, rapports, mon compte.

### Tâches

- Processus client : compléter/modifier la fiche d’enregistrement, créer un dossier, expertise, devis, acceptation client, BC, proforma (génération/validation), facture finale, bordereau.
- Atelier et stock : créer/approuver/signer/livrer une picklist, entrée de stock, validation d’entrée.
- Facturation : paiement, bon de commande fournisseur, proforma directe, facture directe, recouvrement.
- Administration : non attribuable (réservée à l’admin).

## Vérifications recommandées après un changement

1. L’employé se reconnecte ou recharge l’application.
2. La barre latérale affiche exactement les pages autorisées.
3. Une page retirée, saisie à la main dans la barre d’adresse, redirige vers `/non-autorise`.
4. Une action retirée ne se déclenche plus (le bouton est masqué ou l’action renvoie « Action non autorisée »).
5. Une action accordée hors rôle fonctionne, à condition d’avoir aussi accordé la page d’accès.

## Fichiers techniques

- Catalogue et règles : `src/lib/permissions.ts`
- Lecture des droits : `src/lib/permissions-server.ts`
- Garde des pages : `src/lib/auth-utils.ts`, `src/app/(app)/layout.tsx`, `src/middleware.ts`
- Garde des actions : `src/lib/actions/guard.ts`
- Interface d’administration : `src/components/admin/user-permissions-dialog.tsx`
- Enregistrement : `src/lib/actions/permissions.ts`

---

## 7. Page Clients & historique (19/12/2026)

- Nouvelle page `/clients` (groupe « Dossiers ») : ADMIN, CONTRÔLEUR, RECEPTIONNISTE par défaut ; attribuable aux autres employés.
- `/clients` et `/clients/[id]` : répertoire importé de l’archive BASE, profils de facturation, véhicules, historique et tarifs de référence.
- Garde : `exigerPage("/clients")` dans `src/lib/actions/clients-base.ts` ; ajout à `PAGE_DEFINITIONS` (`src/lib/permissions.ts`).
- Les données de l’archive sont dans `ArchiveFacture` (hors créances/factures courantes) ; voir `docs/base/INTEGRATION-BASE.md`.
