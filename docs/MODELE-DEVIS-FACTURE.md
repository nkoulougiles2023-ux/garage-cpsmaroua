# Modèle commercial unique — Devis / Facture / Proforma

## Principe

Un seul modèle PDF est utilisé pour le **devis**, la **facture proforma** et la **facture définitive** :

> Le devis et la facture ont exactement la même mise en page, les mêmes blocs et les mêmes informations. Seul le **titre** change, ainsi que les dates propres au document (validité du devis / échéance de la facture).

Le template est enregistré dans :

- `src/lib/pdf/cps/document-commercial.tsx` — mise en page unique ;
- `src/lib/pdf/cps/devis.tsx` — alimente le modèle avec les données du devis ;
- `src/lib/pdf/cps/facture.tsx` — alimente le modèle avec les données de la proforma/facture ;
- `src/app/api/pdf/processus/[type]/[id]/route.ts` — expose les PDF :
  - `/api/pdf/processus/devis/[id]`
  - `/api/pdf/processus/proforma/[id]`
  - `/api/pdf/processus/facture/[id]`

## Contenu du modèle

1. En-tête officiel CPS (`public/CPS1.png`) et pied de page légal (`public/CPS2.png`).
2. Titre : `DEVIS`, `FACTURE` ou `FACTURE PROFORMA`.
3. Numéro et bloc méta : date, validité/échéance, dossier, n° BC client, n° OR client, référence devis.
4. Bloc client : nom, téléphone, e-mail, adresse, mentions « DOIT ».
5. Bloc véhicule : marque/modèle, immatriculation, châssis, kilométrage, service.
6. Objet.
7. Tableau : N°, désignation, référence, quantité (+ unité), P.U., prix total, puis **ligne de pied « Main-d’œuvre »** (forfait, prix uniquement — sans quantité, P.U. ni heures).
8. Conditions et totaux : HT, **TVA (19,25 %)** et **IR (5,5 %)** ajoutés uniquement si les cases correspondantes sont cochées dans le devis, TTC, **net à payer**.
9. Montant en lettres.
10. Bloc règlement : mode de paiement, validité/échéance, banque SGBC, référence à rappeler.
11. Signatures client et CPS + mention « Bon pour accord » pour le devis.
12. Pour la proforma : mention rouge « DOCUMENT PROFORMA — NE VAUT PAS ENCAISSEMENT ».

## Flux métier

```
Fiche d'enregistrement
        ↓
Fiche de diagnostic / expertise
        ↓
DEVIS  ──────────────► acceptation / signature client
        ↓
Bon de commande client (saisie + scan)
        ↓
FACTURE PROFORMA (même modèle)
        ↓
Travaux + picklist validé (SIGNÉ / LIVRÉ)
        ↓
FACTURE DÉFINITIVE (même modèle)
        ↓
Bordereau de livraison
```

- Le devis porte les lignes, conditions et la signature du client.
- La proforma reprend les informations du devis accepté et du bon de commande.
- La facture définitive reprend le même modèle et les mêmes informations ; les **pièces** facturées proviennent du **picklist validé**, la **main-d’œuvre** reprend le **forfait du devis** (prix unique saisi par le contrôleur) et les taxes reprennent les cases TVA/IR du devis.
- **Depuis le 26/12/2026**, la TVA (19,25 %) et l’IR (5,5 %) sont des options du contrôleur dans le devis et le BC : ajoutés au total HT s’ils sont cochés, totalement absents des documents s’ils sont décochés. Les formules de retenue par client ne pilotent plus le circuit devis → BC → proforma → facture ; voir [`DESIGN-DEVIS-FLEXIBLE.md`](DESIGN-DEVIS-FLEXIBLE.md).
- Le devis est **modifiable** (y compris accepté tant que la facture finale n’est pas payée) ; ses corrections suivent automatiquement le BC, la proforma et la facture en attente.

## Exemples générés

- [Devis de démonstration](../docs/formation/modele-devis-demo.pdf)
- [Facture de démonstration](../docs/formation/modele-facture-demo.pdf)
- [Proforma de démonstration](../docs/formation/modele-proforma-demo.pdf)

Les trois PDF sont générés à partir du **même composant**, avec les mêmes données de dossier : seule l’identité du document change.

## Améliorations prévues

- Gestion multi-pages automatique pour les devis/factures à nombreuses lignes.
- Bloc « observations » et informations services rendus (dates d’entrée/sortie) selon le client — les heures des lignes de devis ont été retirées le 26/12/2026.
- Mentions légales spécifiques par profil de facturation.
- Signature électronique directement dans le PDF et cachet CPS.
- Modèles de mise en page par client (CFAO, OLAM, institutions) sans modifier le socle commun.
