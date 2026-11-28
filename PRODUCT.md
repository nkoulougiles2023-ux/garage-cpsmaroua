# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clients du garage (public)** — propriétaires de véhicules, chauffeurs, exploitants de flottes et de camions à Maroua et dans l'Extrême-Nord du Cameroun. Ils consultent le site depuis un téléphone, souvent en réseau mobile, pour trouver un atelier de confiance, demander un devis ou acheter une pièce détachée.
- **Personnel de l'atelier** — réceptionniste, chef d'atelier (contrôleur), magasinier, administrateur. Ils utilisent l'application interne pour suivre les ordres de réparation, les picklists, le stock et les factures.
- **Client portail** — client disposant d'un compte pour suivre ses réparations et ses factures.
- **Apprenants** — le centre est aussi un centre de formation professionnelle agréé ; les formations sont une activité réelle de la maison mère.

## Product Purpose

Site public et boutique en ligne des **Garages CPS Maroua** (Centre Polytechnique du Sahel, Sarl), adossés à l'application de gestion d'atelier existante. Le site présente les prestations réelles du garage (tôlerie, soudure, électricité automobile, poids lourds, poids légers, mécanique générale, formation professionnelle), vend des pièces détachées issues du stock du magasin avec paiement **Orange Money**, et capte les demandes de devis. Succès = un visiteur obtient un devis ou une pièce sans se déplacer, et l'atelier reçoit une demande exploitable.

## Positioning

Un atelier qui **documente chaque véhicule** : ordre de réparation signé, pièces tracées par code-barres, fiche de clôture et facture détaillée. La vitrine publique montre ces documents de travail au lieu de promesses marketing. Le garage est aussi un centre polytechnique agréé (formation professionnelle), ce qui le distingue d'un simple réparateur.

## Operating Context

- Maroua, Extrême-Nord, Cameroun ; interface entièrement en français ; devise FCFA (XAF), montants entiers.
- Téléphone et WhatsApp sont les canaux de contact dominants ; le site doit fonctionner sur mobile et réseau faible avant tout.
- Paiement mobile dominant : Orange Money (et MTN MoMo côté application interne).
- Les pièces vendues en ligne proviennent du stock réel du magasin (modèle `Piece`, décrémenté à la validation du paiement).
- Documents de travail : Ordre de Réparation (OR), Picklist, Fiche de Clôture, Facture — chacun numéroté (OR-YYYY-NNN, PK-…, FC-…, FAC-…).
- Identité vérifiable : BP 313 Maroua, face Stade Municipal ; tél. +237 694 44 49 35 / 677 51 43 38 ; centrepolytechniquesahel@yahoo.com ; RC/MVR/18/B/063 ; Cont. M021812675810Z ; Décision n° 0031/DT/MINT/SG/DTR/SDPSR/SFCAM du 01/01/13 ; Arrêté n° 009/MINEFOP/SG/DFOP/SDGS/SACD du 24 février 2011 ; compte SGBC Maroua 06 08 0265039 08.

## Capabilities and Constraints

- Existant : application Next.js 16 / Prisma 7 / PostgreSQL (Supabase) / NextAuth v5, 5 rôles, réception, OR, pannes, interventions, picklists avec circuit de signature, stock avec codes-barres, facturation, PDF, paiements Orange Money / MTN MoMo (collecte).
- Ajouté : site public (accueil, boutique), commandes de pièces, demande de devis, paiement Orange Money de la boutique (API Webpay si clés configurées, sinon flux USSD `#150#` avec référence de transaction vérifiée par le personnel).
- Contrainte technique : hébergement Vercel, base Supabase ; ne pas casser l'application interne ni son authentification ; les routes publiques doivent rester accessibles sans session.
- Aucune photo réelle des installations n'est disponible dans le dépôt. Les visuels de la vitrine sont donc dessinés (schémas techniques, fiches) et non photographiques.

## Brand Commitments

- Noms : **GARAGES CPS MAROUA**, **CENTRE POLYTECHNIQUE DU SAHEL (Sarl)**.
- Logo existant : `public/CPS1.png` (bandeau jaune « GARAGES CPS MAROUA », mention des activités, logos des marques prises en charge) et `public/CPS2.png` (mentions légales du siège).
- Marques prises en charge affichées sur le bandeau officiel : Toyota, Isuzu, Nissan, Ford, Hyundai, Suzuki, Renault Trucks, Mitsubishi, Kia, Peugeot, et autres.
- Activités revendiquées par l'enseigne : prestation de services, commerce général, formation professionnelle, réparation automobile.
- Couleurs présentes dans le logo : jaune, rouge, bleu, noir. Le site public peut réinterpréter cette énergie, mais le jaune « atelier » reste le signal de marque.

## Evidence on Hand

- `public/CPS1.png` : bandeau officiel de l'enseigne (activités, marques, adresse, téléphones, e-mail).
- `public/CPS2.png` : plaque des mentions légales (siège, RCCM, contributions, décisions, banque).
- `docs/superpowers/specs/2026-03-28-cps-maroua-garage-app-design.md` : spécification produit complète de l'application de gestion.
- Code applicatif réel : workflow OR / picklist / fiche de clôture / facture, catalogue pièces avec stock et codes-barres, paiements mobiles.
- Absences à ne pas inventer : témoignages clients, nombre d'années, nombre de véhicules réparés, certifications non citées, photos des installations, tarifs de prestations non confirmés.

## Product Principles

1. **Montrer le travail, pas le slogan.** Les documents de l'atelier (fiche, traçabilité, facture) sont la preuve ; aucun témoignage ni chiffre inventé.
2. **Le téléphone d'abord.** Chaque parcours (devis, pièce, paiement) doit aboutir sur un écran mobile en réseau lent.
3. **Le prix se lit.** FCFA entiers, totaux détaillés, paiement Orange Money explicite, aucune surprise à la caisse.
4. **L'application est la promesse.** Le site public et l'application interne partagent le même catalogue et les mêmes commandes.
5. **Identité vérifiable.** Adresse, téléphones, agréments et mentions légales réelles visibles ; le reste est étiqueté comme exemple (spécimen).

## Accessibility & Inclusion

- Interface en français, ton direct et lisible ; contrastes élevés (usage en extérieur, plein soleil du Sahel).
- Navigation clavier complète, focus visible, cibles tactiles ≥ 44 px, `prefers-reduced-motion` respecté.
- Aucun contenu essentiel ne dépend uniquement de la couleur.
