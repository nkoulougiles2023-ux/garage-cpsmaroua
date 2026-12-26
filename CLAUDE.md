# CPS Maroua — Garage Management System + Site public & Boutique

## Project Overview

Application de gestion du garage **GARAGES CPS MAROUA** (Centre Polytechnique du Sahel, Sarl — face Stade Municipal, BP 313 Maroua, Cameroun), **plus** un site public et une boutique en ligne.

Deux surfaces dans une seule application Next.js :

1. **Application interne** (`/dashboard`, `/ordres`, `/magasin`, `/picklists`, `/factures`, `/paiements`, `/rapports`, `/utilisateurs`, `/parametres`, espace client) — gestion complète du cycle de réparation. UI en français, thème vert.
2. **Site public** (`/`, `/boutique`, `/boutique/panier`, `/boutique/commande/[numero]`) — vitrine des prestations + boutique de pièces avec paiement **Orange Money**. Monde visuel « papeterie d'atelier » distinct (papier os, encre, jaune signal, tampon rouge).

Identité réelle (bandeau `public/CPS1.png` et plaque `public/CPS2.png`) :
- Garages CPS Maroua / Centre Polytechnique du Sahel (Sarl)
- BP 313 Maroua, face Stade Municipal — tél. +237 694 44 49 35 / 677 51 43 38
- centrepolytechniquesahel@yahoo.com
- RC/MVR/18/B/063 · Cont. M021812675810Z · Décision 0031/DT/MINT/... du 01/01/13 · Arrêté 009/MINEFOP/... du 24/02/2011 · SGBC Maroua 06 08 0265039 08
- Activités : prestation de services, commerce général, formation professionnelle, réparation automobile

## Tech Stack

- **Framework:** Next.js 16.2 (App Router, Turbopack)
- **UI interne:** shadcn/ui variante **base-ui** (`@base-ui/react`, prop `render`, PAS `asChild`)
- **UI publique:** composants et CSS sur mesure (`src/app/(public)/public.css`), polices Barlow + Barlow Condensed via `next/font`
- **DB:** PostgreSQL **Supabase** (pooler port 6543, `?pgbouncer=true`), Prisma 7 + `@prisma/adapter-pg`
- **Auth:** NextAuth v5 credentials, JWT ; `src/middleware.ts` protège tout sauf le site public
- **Styling:** Tailwind CSS v4 (app) + CSS custom (public)
- **Langue:** français uniquement. Devise **FCFA (XAF)**, entiers.
- **Déploiement:** Vercel (projet `garage-cpsmaroua`), **production : https://garage-cpsmaroua.vercel.app** (déployé). Base : Supabase projet `mnuxkcyphguqimvqxffp`, region eu-west-1, pooler `aws-1-eu-west-1.pooler.supabase.com` (6543 runtime / 5432 migrations).
- **Logo officiel:** `Image/CPS LOGO.png` (emblème rond livré le 29/11/2026). Variantes générées: `public/cps-logo-round.webp` (web), `public/cps-logo-round.png` (PDF, 400 px), `src/app/icon.png` (favicon), `src/app/apple-icon.png`, `public/og-cps.jpg` (Open Graph 1200x630). Utilisé dans l'en-tête/pied du site public, les pages d'accès, la sidebar et l'en-tête de l'application, les en-têtes PDF et le favicon.
- **Liquid Glass:** couche de surfaces translucides (blur 22–28 px + saturation, bord lumineux, ombre douce, rayons 20–24 px, boutons pilule) sur la vitrine et l'application, avec repli `prefers-reduced-transparency`.
- **Skill design:** `design-taste-frontend` (taste-skill 2.5.1) installé dans `~/.dsh/skills/taste-skill` — principes appliqués : héros entré une fois, moment typographique, micro-interactions, suppression des apparitions au défilement, interface atelier densifiée (header unique, dashboard, sidebar).
- **Tests:** Playwright (chromium) pour captures et E2E

## Structure clé

```
src/app/
  (app)/                  # Application interne (AppShell + auth)
    commandes-boutique/   # Gestion des commandes boutique + demandes de devis (ADMIN/MAGASINIER/RECEPTIONNISTE)
  (public)/               # Site public (sans auth)
    layout.tsx            # Shell public, fonts, header/footer, SEO
    page.tsx              # Accueil : héros + prestations + boutique + circuit + maison + contact
    public.css            # Monde visuel public (tokens + composants)
    boutique/page.tsx     # Catalogue filtrable
    boutique/panier/      # Tunnel de commande (client)
    boutique/commande/[numero]/ # Suivi commande + paiement Orange Money
  api/webhooks/orange-money/ # Notifications Orange Money Webpay (boutique + flux historique)
src/components/public/    # Header, panier, fiches, produits, formulaires, tunnel
src/lib/boutique/         # config (enseigne, services, tarifs), queries, orders, paiement
src/lib/payments/         # orange-webpay.ts (nouveau client OAuth Webpay), orange-money.ts (historique), mtn-momo.ts
src/lib/actions/boutique.ts # Server actions publiques (devis, commandes, paiement) + staff (validation/annulation)
src/lib/shop/             # store panier zustand persist + store UI
prisma/schema.prisma      # Modèles app + Commande/CommandeLigne/DemandeDevis
prisma/seed-boutique.ts   # Catalogue de départ (pièces, prix FCFA, stock)
PRODUCT.md                # Vérité produit (impeccable)
.impeccable/surfaces/landing.md # Contrat de direction du site public
```

## Application interne — rappels

- **5 rôles:** `ADMIN`, `RECEPTIONNISTE`, `MAGASINIER`, `CONTROLEUR`, `CLIENT` (rôle dans le JWT, lu via `(session.user as any).role`)
- `requireRole()` / `requireAuth()` dans `src/lib/auth-utils.ts` (redirigent, à utiliser dans les pages)
- **Circuit picklist:** `EN_ATTENTE → APPROUVE_ADMIN → SIGNE → DELIVRE`
- Sections atelier : `TOLERIE`, `SOUDURE`, `ELECTRICITE`, `POIDS_LOURDS`, `POIDS_LEGERS`
- Numérotation auto : `OR-YYYY-NNN`, `PK-...`, `FC-...`, `FAC-...`
- PDF via `@react-pdf/renderer` (`/api/pdf/[type]/[id]`)
- Server actions : `"use server"`, toutes `async`, retour `{ data }` / `{ error }`
- Comptes de test (mot de passe `admin123`) : admin@ / controleur@ / reception@ / magasin@cpsmaroua.cm
- Compte client démo : `client@cpsmaroua.cm` / `client123`
- Authentification publique : `/connexion`, `/inscription` (création de compte CLIENT), `/mot-de-passe-oublie` (vérification e-mail + téléphone, jeton HMAC 20 min), `/mon-compte` (changement de mot de passe connecté). Détails : `docs/COMPTES-ET-ACCES.md`.
- Admin : réinitialisation d'un mot de passe depuis `/utilisateurs` (bouton « Mot de passe »).
- Taux main-d'œuvre configuré : `10 000 FCFA/h` (`src/lib/constants.ts`)
- **Devis / BC (26/12/2026)** : le devis client est **modifiable à tout moment**, y compris après travaux / facture finale / paiement ; ses corrections suivent BC, proforma et facture finale. Après paiement, la facture suit et son solde est recalculé : total > payé → `EN_ATTENTE` avec complément ; total < payé → trop-perçu signalé. La main-d'œuvre est une **ligne de pied forfaitaire, prix unique sans heures** ; `DevisLigne.heures` a été supprimée. **TVA 19,25 %** et **IR 5,5 %** sont deux options à cocher, calculées sur le HT (lignes + MO) et ajoutées au TTC ; décochées, elles disparaissent de tous les documents. Voir `docs/DESIGN-DEVIS-FLEXIBLE.md`.

## Site public — monde visuel

Contrat complet : `.impeccable/surfaces/landing.md`. En bref :
- **Papier os** `#F2EDE1`, **encre** `#15160F`, **jaune atelier** `#FFC400`, **tampon rouge** `#A9321B`, **acier** `#191D1B`.
- **Barlow Condensed** (titres capitales) + **Barlow** (texte). Chiffres tabulaires. Rayons ≤ 4 px.
- Motifs : fiche d'intervention perforée (spécimen), registre des prestations en lignes, tickets de stock, schéma technique de camion au trait, tampons inclinés, filets pointillés.
- Tout est **en français**, aucune mention inventée (pas de témoignages, pas de photos). Le bandeau officiel et les mentions légales sont les preuves.
- Composants publics : `site-header`, `cart-panel`, `quote-form`, `job-card`, `blueprint`, `service-register`, `product-card`, `boutique-catalogue`, `checkout-form`, `order-payment-panel`, `reveal`, `brands-strip`, `part-art` (illustrations SVG par catégorie).
- Classes utilitaires du monde : `.display`, `.h2`, `.h3`, `.label`, `.label-sm`, `.wrap`, `.section`, `.on-steel`, `.btn`, `.btn-primary`, `.input`, `.select`, `.field`, `.notice`, `.stamp-mark`, `.status-stamp`.
- `prefers-reduced-motion` respecté ; contenu visible sans JS (Reveal + noscript).

## Boutique & Orange Money

- Catalogue = pièces réelles du magasin : `Piece.enVenteEnLigne = true` et `quantiteEnStock > 0`. Fallback `PIECES_DEMO` si la base est injoignable (boutons désactivés, jamais de page cassée).
- Panier : zustand + localStorage (`cps-panier-v1`), rendu client uniquement après hydratation.
- **Server actions** (`src/lib/actions/boutique.ts`) : recalculent **toujours** les prix depuis la base, vérifient le stock, génèrent `CMD-AAAA-XXXXXX`, notifient le personnel.
- **Orange Money Webpay** (`src/lib/payments/orange-webpay.ts`) :
  - Production Cameroun : `https://api.orange.com/orange-money-webpay/cm/v1`, devise `XAF` (sandbox `dev/v1` → `OUV`).
  - OAuth : `POST https://api.orange.com/oauth/v3/token`, `Basic base64(client_id:client_secret)`.
  - Création : `POST {base}/webpayment` → `pay_token`, `payment_url`, `notif_token`. Pas de champ `customer`.
  - Statut : `POST {base}/transactionstatus` avec `order_id` + `amount` + `pay_token` → `INITIATED|PENDING|EXPIRED|SUCCESS|FAILED`.
  - Notification : `{ status, notif_token, txnid }` — **pas de signature** : on retrouve la commande par `notifTokenOrange` puis on re-vérifie via l'API avant d'encaisser.
  - Variables : `ORANGE_MONEY_BASE_URL`, `ORANGE_MONEY_TOKEN_URL`, `ORANGE_MONEY_CURRENCY`, `ORANGE_MONEY_MERCHANT_KEY`, `ORANGE_MONEY_AUTH_HEADER` (ou `ORANGE_MONEY_CLIENT_ID`/`SECRET`).
- **Repli USSD** si les clés marchand manquent ou si l'API échoue : la commande passe en `PAIEMENT_EN_VERIFICATION`, le client paie via `#150#` au 694 44 49 35, saisit sa référence de transaction, le personnel valide dans `/commandes-boutique`.
- **Encaissement** (`src/lib/boutique/orders.ts`) : transaction atomique + idempotente ; verrou `updateMany statut != PAYEE`, décrément du stock réel, création de `MouvementStock` SORTIE (`Vente boutique CMD-…`), notification.
- Statuts : `EN_ATTENTE_PAIEMENT → PAIEMENT_EN_VERIFICATION → PAYEE` (ou `ANNULEE`).
- Retrait atelier gratuit ; livraison Maroua 1 000 FCFA (offerte dès 50 000) — **à confirmer par le gérant** (`src/lib/boutique/config.ts`).

## Variables d'environnement

`.env` + `.env.local` (Prisma lit `.env` via `prisma.config.ts`, Next lit les deux) :
```
DATABASE_URL=...supabase pooler...
NEXTAUTH_URL=https://garage-cpsmaroua.vercel.app
NEXTAUTH_SECRET=<secret>
NEXT_PUBLIC_SITE_URL=https://garage-cpsmaroua.vercel.app

ORANGE_MONEY_BASE_URL=https://api.orange.com/orange-money-webpay/cm/v1
ORANGE_MONEY_CURRENCY=XAF
ORANGE_MONEY_MERCHANT_KEY=
ORANGE_MONEY_AUTH_HEADER=
ORANGE_MONEY_NOTIF_URL=https://garage-cpsmaroua.vercel.app/api/webhooks/orange-money
ORANGE_MONEY_RETURN_URL=https://garage-cpsmaroua.vercel.app/boutique
ORANGE_MONEY_CANCEL_URL=https://garage-cpsmaroua.vercel.app/boutique

MTN_MOMO_* (collecte interne, non configuré)
```
Sans clés Orange Money, la boutique fonctionne en mode USSD (aucune erreur utilisateur).

## Commandes

```bash
npm run dev                                  # dev (Turbopack)
npm run build                                # prisma generate + next build
npm run start                                # prod local
npx prisma migrate deploy                    # appliquer les migrations (Supabase)
npx prisma generate                          # régénérer le client
npx tsx prisma/seed.ts                       # 4 utilisateurs (password admin123)
npx tsx prisma/seed-boutique.ts              # catalogue boutique (pièces + stock)
node tools/screenshots.mjs                   # captures de contrôle (dev server requis)
npx playwright test                          # E2E (si tests présents)
```

## Développement — pièges connus

- Next 16 : `params` et `searchParams` sont **des Promises** dans les pages.
- Prisma 7 + adapter-pg : `PrismaPg({ connectionString })` obligatoire.
- `.env.local` seul ne suffit pas pour Prisma CLI → `.env` doit contenir `DATABASE_URL`.
- Le middleware matcher exclut les fichiers avec extension ; `/` et `/boutique*` sont explicitement publics.
- shadcn base-ui : `<DialogTrigger render={<Button/>}>` (pas `asChild`) ; `Select.onValueChange` reçoit `string | null`.
- Les pages publiques utilisent `revalidate` (accueil 300 s, boutique 120 s) ; la page commande est `force-dynamic`.
- Ne jamais importer `src/lib/db` ou `orange-webpay` dans un composant client.

## État & suite (mise à jour 28/11/2026)

- [x] Site public complet et responsive (accueil, boutique, panier, suivi commande)
- [x] Modèles commande/devis + migration `20261128120000_boutique_en_ligne`
- [x] Intégration Orange Money Webpay + repli USSD + validation staff
- [x] Gestion boutique dans l'application interne (`/commandes-boutique`)
- [x] Migration + seed appliqués sur Supabase (37 pièces, 5 comptes)
- [x] Variables Vercel configurées + déploiement production + 7/7 tests production
- [x] Gardes d'autorisation sur toutes les server actions (rôle + isActive relus en base) et pages internes vérifiées par rôle en production
- [x] Cycle complet vérifié en production : commande boutique → référence Orange Money USSD → annulation atelier → stock inchangé → données de test supprimées
- [ ] Renseigner les clés marchand Orange Money (Webpay) quand disponibles
- [ ] Photos réelles de l'atelier (remplacer les schémas)
- [ ] Confirmer tarifs livraison / main-d'œuvre avec le gérant
