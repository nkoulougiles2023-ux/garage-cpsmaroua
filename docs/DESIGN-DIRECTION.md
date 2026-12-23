# La cheffe du garage sur la page d’accueil

**Date :** 23 décembre 2026 (médias fournis le 20/12/2026)  
**Page :** `/` — section `#direction`, héros, contact, pied de page, navigation.  
**Auteur des visuels :** direction CPS — Mme Nazifa Saidou, cheffe du garage.

---

## 1. L’intention

Donner **un visage** à la promesse de confiance du garage. Mme Nazifa Saidou n’est pas une décoration : c’est elle qui tient l’accueil et les rendez-vous de Garages CPS Maroua. Le site le dit, la montre, et le répète aux endroits utiles.

> **Sur « subliminal »** : pas de flash caché, pas de message audio inaudible, pas de suggestion occulte. Le procédé est celui d’une **présence récurrente et assumée** : un médaillon dans le premier écran, une grande section portrait + film, une mention dans le contact, le pied de page et la navigation. Ce qui reste dans l’esprit, c’est un visage associé à la confiance — pas une manipulation.

---

## 2. Où elle apparaît

| Endroit | Forme | Rôle |
|---|---|---|
| **Héros** | Carte « À l’accueil du garage » : médaillon 48 px, « Mme Nazifa Saidou — Cheffe du garage », lien « La rencontrer » | Un visage dans le premier écran, sans concurrencer le formulaire de devis |
| **Section `#direction`** | Titre « La confiance a un visage. », portrait 3:4 encadré papier + ruban + tampon « ACCUEIL CPS MAROUA », piliers Confiance / Satisfaction, film 16:9, CTA téléphone | Le moment fort, entre le bandeau des marques et le manifeste |
| **Contact** | « Rendez-vous : +237 655 00 93 13 — Nazifa Saidou, Cheffe du garage » | Cohérence avec le numéro de rendez-vous déjà configuré |
| **Pied de page** | Lien « La cheffe du garage », nom + rôle sous le numéro de rendez-vous | Découverte tardive, retour possible vers la section |
| **Navigation** | Entrée « La cheffe » (`/#direction`) | Accès direct depuis toutes les pages publiques |
| **Données structurées** | `employee` : Person, `name`, `jobTitle`, `image` | Signale le rôle sans inventer de fondateur ou de direction officielle |

Le titre de la section est un `h2` (`La confiance a un visage.`) ; le nom complet est dans la légende du portrait, le texte d’introduction et la carte du héros.

---

## 3. La section `#direction`

- **Fond acier** (`on-steel`) : respiration sombre entre deux zones papier, comme les autres moments forts du site. La photo conserve ses couleurs naturelles (bleu pétrole, rose poudré, or).
- **Titre** en Barlow Condensed 800, jaune atelier sur « un visage. » ; _kicker_ « LA CHEFFE DU GARAGE ».
- **Portrait** : montage photo papier os, incliné de −1,1°, ruban adhésif, tampon rouge incliné « ACCUEIL CPS MAROUA ». Recadrage 3:4 centré sur le visage et le foulard ; le rôle est écrit en clair sous le nom.
- **Piliers** :
  - **Confiance** — « Un accueil qui écoute votre panne avant de parler devis. Un dossier clair, des étapes nommées, des documents remis. »
  - **Satisfaction** — « Un véhicule rendu avec son histoire : ce qui a été signalé, ce qui a été réparé, ce qui reste à surveiller. »
  - Aucun chiffre, label ou témoignage inventé ; ces promesses reprennent le processus documentaire réel du garage.
- **Film d’accueil** : cadre 16:9, poster, contrôles personnalisés (Lire/Pause, Activer/Couper le son), légende descriptible. Voir [DESIGN-DIRECTION.md §4](#4-le-film-daccueil).
- **Contact** : « Votre rendez-vous, c’est elle » + numéro de rendez-vous + bouton « Prendre rendez-vous ».
- **Copie** : aucune citation entre guillemets attribuée à Mme Saidou ; le texte décrit son rôle réel d’accueil et de rendez-vous. Le mot « reine » n’est pas utilisé sur le site public (registre institutionnel) ; sa fonction est « Cheffe du garage ».

---

## 4. Le film d’accueil

**Fichier :** `public/media/nazifa-saidou-accueil.mp4` — 4,032 s, 1280 × 720, avec bande-son, 3,45 Mo, fourni par la direction. Non réencodé. Le poster est extrait à 3,55 s.

### Comportement

| Situation | Comportement |
|---|---|
| **Desktop ≥ 768 px, mouvement normal, données normales** | Le poster s’affiche. Quand le film entre dans le champ (45 % visible), lecture **muette** automatique en boucle. Il se met en pause hors champ. |
| **Mobile < 768 px** | **Aucun chargement** tant que le visiteur n’a pas cliqué : `preload="none"`, poster + bouton « Lire la vidéo d’accueil ». |
| **`prefers-reduced-motion`** | Pas de lecture automatique ; poster et bouton Lire. |
| **Économie de données** (`navigator.connection.saveData`) | Pas de lecture automatique. |
| **Son** | Muet par défaut. Le bouton « Activer le son » déverrouille la bande-son ; « Couper le son » la remet en sourdine. |
| **Pause / reprise** | Bouton dans la barre sous le film, ou clic sur le poster quand il est arrêté. |
| **Erreur de chargement** | La légende le dit ; le portrait et le texte restent disponibles. |

- `playsInline`, `loop`, `preload="none"`, `poster` : pas de plein écran forcé sur iPhone, pas de lecture en arrière-plan.
- Le titre de la vidéo est porté par `aria-label` : « Vidéo d’accueil : Nazifa Saidou, Cheffe du garage, présente l’écusson du garage. » ; `figcaption` reprend le rôle.
- **Bande-son** : présente ; non transcrite. Le son n’est jamais imposé. Si la bande-son contient une prise de parole, prévoir des sous-titres (voir §7).
- **Contenu visuel** : logo CPS en construction sur les premières images, puis stable ; la boucle complète est conservée pour ne pas tronquer la bande-son.

---

## 5. Accessibilité & performance

- Médaillon du héros `alt=""` (décoratif, le nom est dans le texte voisin) ; portrait avec `alt` complet ; vidéo décrite ; légende.
- Tous les contrôles sont des `<button>` avec libellés explicites ; focus visible jaune sur fond acier ; `aria-pressed` sur le bouton son.
- Aucune information ne dépend de la couleur seule : Confiance/Satisfaction sont écrites, le collage est décoratif (`aria-hidden` sur le tampon).
- Le lien du héros mène à `#direction` ; pas de focus sur la vidéo (non interactive au clavier par elle-même), les boutons le sont.
- **Poids** : portrait WebP 251 Ko (servi optimisé par `next/image`, `sizes` adaptés), médaillon 32 Ko, poster 135 Ko ; vidéo 3,45 Mo **non chargée sur mobile avant clic** et chargée sur desktop uniquement quand la section approche. Aucun script tiers.
- **Réduction** : la section utilise les tokens existants (`--steel`, `--signal`, `--paper`, Barlow Condensed) ; pas de nouvelle police ni de nouvelle bibliothèque.

---

## 6. Vérifications

- `npx tsc --noEmit` : OK.
- Desktop 1440 : autoplay sans son, boucle, Pause → pause, Lire → lecture, Activer le son → `muted: false`, Couper → `muted: true`, aucun débordement, aucune erreur console.
- Mobile 390 : vidéo non préchargée (`readyState: 0`, en pause) avant clic ; clic sur le poster → chargement et lecture ; aucun débordement.
- 1024, 768, 360 px : débordement horizontal 0, portrait chargé avec bon `alt`.
- `prefers-reduced-motion: reduce` : autoplay désactivé, poster + bouton affichés ; lecture manuelle fonctionnelle.
- Images `next/image` : portrait rendu en 440 px (1024), 706 px (768), 331 px (360), qualité adaptée.
- Captures : `docs/accueil/apercus/home-v2-fold.png`, `home-v2-direction.png`, `home-v2-direction-bas.png`, `home-v2-mobile-fold.png`, `home-v2-mobile-direction.png`, `home-v2-mobile-bas.png`, `home-v2-1024.png`, `home-v2-768.png`.
- Build production et vérification en ligne : voir §8.

---

## 7. Limites & propositions

- **Bande-son non transcrite** : si la vidéo contient un message parlé, ajouter des sous-titres français et une transcription. En l’état, la lecture muette par défaut et le bouton d’activation rendent le son facultatif.
- **Déformations d’animation** : la vidéo fournie est une animation (logo en reconstruction en début de boucle). Si une version plus propre est disponible, elle se substitue sans changement de code (même nom de fichier).
- **Photos d’atelier réelles** : toujours attendues pour remplacer certains schémas ; le portrait de la cheffe ne les remplace pas.
- **Autres pages** : le portrait pourrait apparaître sur `/boutique` (accueil) ou dans un futur « À propos » ; pour l’instant, la page d’accueil porte la présence, conformément à la demande.
- **Direction officielle** : le site conserve « Direction : M. Madi » ; Mme Saidou est présentée comme cheffe du garage. À harmoniser si l’organigramme officiel évolue.
- **Évolution possible** : message vidéo plus long (20–30 s) avec sous-titres, ou version verticale 9:16 pour le mobile.

---

## 8. Mise en production

- Build : `npm run build` — OK ; `npx tsc --noEmit` — OK.
- Commit : `63ca442` (`feat(accueil): la cheffe du garage, portrait et film d'accueil`), poussé sur `main`, déployé en production Vercel (déploiement `garage-cpsmaroua-dzuzlc8uk`, statut **Ready**, alias `https://garage-cpsmaroua.vercel.app`).
- Contrôle post-déploiement : la page d'accueil contenant « La confiance a un visage. » a été servie en HTTP 200 sur l'alias de production. La session de test navigateur Playwright sur la production (autoplay, contrôles, mobile) n'a pas pu être rejouée : le réseau de l'environnement est devenu injoignable (y compris `example.com`) juste après. Toute la QA interactive a été faite sur le build local avant déploiement ; refaire un passage visuel production dès retour du réseau.

---

## 9. Fichiers

| Fichier | Rôle |
|---|---|
| `src/app/(public)/page.tsx` | Carte d’accueil dans le héros, section `#direction`, données structurées `employee`, contact |
| `src/components/public/direction-film.tsx` | Film : autoplay conditionnel, pause hors champ, son optionnel, fallback poster |
| `src/app/(public)/public.css` | Styles `hero-host`, `direction-*`, film, réponses 1024 / 900 / 640 / 420, mouvement réduit |
| `src/components/public/site-header.tsx` | Entrée de navigation « La cheffe » |
| `src/components/public/site-footer.tsx` | Lien « La cheffe du garage », nom + rôle sous le rendez-vous |
| `src/lib/boutique/config.ts` | `rendezVousRole`, chemins des visuels |
| `public/media/nazifa-saidou-*` | Portrait, médaillon, film, poster |
| `docs/media-src/nazifa-saidou-original.jpg` + `README.md` | Source et provenance |
| `docs/accueil/apercus/` | Captures avant/après |
| `.impeccable/surfaces/landing.md` | Contrat de surface mis à jour (direction) |
