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
- **Contraintes** : français, FCFA, mobile-first, réseau lent, pas de témoignages inventés. Photos et vidéo de la cheffe du garage fournies par la direction le 20/12/2026.

## Direction contract

**THESIS** — Le site est la papeterie de l'atelier : fiche d'intervention, registre des prestations, tickets de stock. Il refuse le template « hero + trois cartes + chiffres » des sites de garage, et démontre le travail par des documents réels plutôt que par des promesses.

**OWN-WORLD** — Papier os du Sahel (#F2EDE1), encre (#15160F), jaune atelier (#FFC400), tampon rouge (#A9321B), acier sombre (#191D1B) pour les respirations. Titres Barlow Condensed 700/800 capitales, texte Barlow, chiffres tabulaires, libellés à fort interlettrage. Matières : cartes perforées, filets pointillés, tampons inclinés, schémas techniques au trait. Aucun arrondi généreux : rayons ≤ 4 px, filets francs.

**STORY** — « On ne répare pas à l'aveugle » : chaque véhicule repart avec son dossier, chaque pièce est tracée. Le visiteur demande un devis (formulaire réel dans le premier écran) ou commande une pièce du stock, payable Orange Money, retirée à l'atelier ou livrée à Maroua.

**FIRST VIEWPORT** — Desktop 1440 : bandeau de service (adresse, téléphones) + en-tête (mot-symbole CPS, navigation, panier, bouton Devis). Grille deux colonnes : à gauche le titre « ON NE RÉPARE PAS À L'AVEUGLE » en très grande échelle, la promesse en deux lignes, le formulaire de devis compact à quatre champs, puis un lien vers la boutique ; à droite la fiche d'atelier papier (spécimen tamponné) inclinée sur un panneau acier portant un schéma technique au trait. Mobile 390 : en-tête compact, titre, fiche, formulaire, dernier chiffre de preuve. Action principale visible sans défilement sur téléphone.

**FORM** — Nouvelle surface dans l'application existante, position 1 sur la liste (la plus résonante : la papeterie est déjà produite par le produit). `seed: none (unavailable)` (aucune génération d'images disponible ; construction code-led).

**FINISH** — unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Photos réelles de l'atelier à fournir par le client (remplaceraient les schémas). Les visuels de la cheffe du garage sont désormais fournis (portrait + film d'accueil) ; la vidéo animée contient une bande-son, lue uniquement après activation explicite.
- Clés marchand Orange Money Webpay à fournir ; en attendant, flux USSD `#150#` + vérification par le personnel.
- Frais de livraison Maroua (1 000 FCFA) et tarif main-d'œuvre (10 000 FCFA/h) à confirmer par le gérant.

---

## Mise à jour 23/12/2026 — La cheffe du garage

- **Intention** : donner un visage à la promesse de confiance. Mme Nazifa Saidou, cheffe du garage, est présente en trois touches : médaillon + signature dans le héros, grande section « La confiance a un visage. » avec portrait et film d'accueil, puis mention au contact et au pied de page.
- **Placement** : la section `#direction` s'insère entre le bandeau des marques et le moment typographique, sur l'acier sombre (`on-steel`). Elle réutilise les matières de la maison : montage photo sur papier os, ruban adhésif, tampon rouge « ACCUEIL CPS MAROUA », filets pointillés. Le portrait est le point focal ; le film 16:9 est cadré comme un écran d'atelier.
- **Copie** : « La confiance a un visage. » — « Confiance » et « Satisfaction » sont développés en engagements factuels (accueil, dossier, restitution), sans témoignage ni citation inventée. Aucun texte n'est attribué à Mme Saidou entre guillemets.
- **Vidéo** : `public/media/nazifa-saidou-accueil.mp4` (4 s, 1280×720, avec son) ; poster extrait de la vidéo ; lecture en boucle, muette par défaut. Autoplay uniquement sur grand écran, quand la vidéo entre dans le champ, hors `prefers-reduced-motion` et hors économie de données. Sur mobile et en mouvement réduit : poster + bouton Lire ; le fichier n'est chargé qu'au clic. Boutons Pause, Lire et Activer/Couper le son accessibles au clavier.
- **Accessibilité** : portrait avec texte alternatif complet, film légendé et décrit, contrôles natifs `button` avec libellés explicites, focus visible jaune sur acier, aucune information portée par la couleur seule.
- **Performance** : portrait WebP 251 Ko (Next/Image, `sizes` adaptés), médaillon 32 Ko, poster 134 Ko, vidéo 3,45 Mo chargée uniquement à la lecture (ou à l'entrée dans le champ sur desktop). Aucun script tiers.
- **Preuves** : captures `docs/accueil/apercus/` ; détail : `docs/DESIGN-DIRECTION.md` ; provenance des médias : `docs/media-src/README.md`.
