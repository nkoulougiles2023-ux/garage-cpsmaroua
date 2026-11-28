# Surface brief — Accueil public (mode Persuade)

## Scope

Route `/` (accueil) et son extension boutique `/boutique`, `/boutique/commande/[numero]`.
Public sans authentification. Toutes les autres routes restent dans l'application interne (Operate).

## Audience, job, action

- **Qui** : propriétaires de véhicules, chauffeurs, exploitants de flottes et camions de Maroua et de l'Extrême-Nord, sur téléphone.
- **Job** : trouver un atelier fiable qui documente son travail, obtenir un devis, acheter une pièce disponible immédiatement.
- **Action principale** : demander un devis (formulaire court, fonctionnel).
- **Action secondaire** : commander une pièce en stock et payer par Orange Money.
- **Preuve** : la fiche d'atelier (spécimen), le circuit documentaire réel OR → Picklist → Fiche de clôture → Facture, l'identité vérifiable de l'enseigne et du Centre Polytechnique du Sahel, le stock réel du magasin.
- **Contraintes** : français, FCFA, mobile-first, réseau lent, pas de photos disponibles, pas de témoignages inventés.

## Direction contract

**THESIS** — Le site est la papeterie de l'atelier : fiche d'intervention, registre des prestations, tickets de stock. Il refuse le template « hero + trois cartes + chiffres » des sites de garage, et démontre le travail par des documents réels plutôt que par des promesses.

**OWN-WORLD** — Papier os du Sahel (#F2EDE1), encre (#15160F), jaune atelier (#FFC400), tampon rouge (#A9321B), acier sombre (#191D1B) pour les respirations. Titres Barlow Condensed 700/800 capitales, texte Barlow, chiffres tabulaires, libellés à fort interlettrage. Matières : cartes perforées, filets pointillés, tampons inclinés, schémas techniques au trait. Aucun arrondi généreux : rayons ≤ 4 px, filets francs.

**STORY** — « On ne répare pas à l'aveugle » : chaque véhicule repart avec son dossier, chaque pièce est tracée. Le visiteur demande un devis (formulaire réel dans le premier écran) ou commande une pièce du stock, payable Orange Money, retirée à l'atelier ou livrée à Maroua.

**FIRST VIEWPORT** — Desktop 1440 : bandeau de service (adresse, téléphones) + en-tête (mot-symbole CPS, navigation, panier, bouton Devis). Grille deux colonnes : à gauche le titre « ON NE RÉPARE PAS À L'AVEUGLE » en très grande échelle, la promesse en deux lignes, le formulaire de devis compact à quatre champs, puis un lien vers la boutique ; à droite la fiche d'atelier papier (spécimen tamponné) inclinée sur un panneau acier portant un schéma technique au trait. Mobile 390 : en-tête compact, titre, fiche, formulaire, dernier chiffre de preuve. Action principale visible sans défilement sur téléphone.

**FORM** — Nouvelle surface dans l'application existante, position 1 sur la liste (la plus résonante : la papeterie est déjà produite par le produit). `seed: none (unavailable)` (aucune génération d'images disponible ; construction code-led).

**FINISH** — unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Photos réelles de l'atelier à fournir par le client (remplaceraient les schémas).
- Clés marchand Orange Money Webpay à fournir ; en attendant, flux USSD `#150#` + vérification par le personnel.
- Frais de livraison Maroua (1 000 FCFA) et tarif main-d'œuvre (10 000 FCFA/h) à confirmer par le gérant.
