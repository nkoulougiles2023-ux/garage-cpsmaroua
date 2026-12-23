# Médias — Mme Nazifa Saidou, cheffe du garage

**Reçus le :** 20 décembre 2026, de la direction (image WhatsApp + vidéo d’animation).  
**Usage :** page d’accueil publique de Garages CPS Maroua, section « La confiance a un visage. ».  
**Ne pas réutiliser hors du site CPS sans accord de la direction.**

## Fichiers sources

| Source | Détails | Empreinte SHA-256 |
|---|---|---|
| `nazifa-saidou-original.jpg` | Photo WhatsApp fournie, 1512 × 2688 px, 758 063 octets | `82e9d72bf1ac482a271226e6963b72d91af633792c5c9de3f7c6ff60d8b9d215` |
| `Animate_website_logo_with_woman_74934665.mp4` (reçu dans `Downloads`, copié sous `public/media/nazifa-saidou-accueil.mp4`) | Animation 1280 × 720, 4,032 s, H.264, avec bande-son, 3 448 726 octets | `a9086719e64e0f746d64bb6d554e4cb12ecf97ece873923d79e77a1fef41c0d2` |

La vidéo n’a **pas été réencodée** ; elle est servie telle que fournie. Le poster est extrait de la vidéo à **3,55 s** (image stable, logo complet, sourire) avec Chrome/Playwright, sans contrôles natifs, puis converti en JPEG.

## Dérivés livrés dans `public/media/`

| Fichier | Rôle | Transformation | Poids | SHA-256 |
|---|---|---|---|---|
| `nazifa-saidou-portrait.webp` | Grand portrait de la section | Original redimensionné à 945 × 1680 (ratio 9:16), WEBP qualité 82 | 251 Ko | `da4d492800a2ac4bd0d8d03c04882eaec03057c78ff5c0e062c6b3c4da2bbb9b` |
| `nazifa-saidou-medaillon.webp` | Médaillon du héros | Recadrage carré 1040 px centré sur le visage, redimensionné 520 × 520, WEBP qualité 84 | 32 Ko | `b24897a87d92a55038c373c05660f40a520987c0a4108127ccb93d6ccee17d0a` |
| `nazifa-saidou-accueil-poster.jpg` | Poster du film | Image vidéo à 3,55 s, 1280 × 720, JPEG progressif qualité 84 | 135 Ko | `b6e2ce9be3b347a0abd56df9d0a7d35f3c9070a00e621442e62264b22f746d28` |
| `nazifa-saidou-accueil.mp4` | Film d’accueil | Copie conforme de la source | 3,45 Mo | `a9086719e64e0f746d64bb6d554e4cb12ecf97ece873923d79e77a1fef41c0d2` |

## Notes de contenu

- La vidéo montre **Mme Nazifa Saidou** présentant l’écusson du Centre Polytechnique du Sahel / CPS Maroua. Les premières images montrent le logo en cours de construction ; la boucle complète est conservée pour ne pas couper une éventuelle prise de parole.
- **Bande-son présente** (octets audio décodés par le navigateur). Le film est **muet par défaut** ; le visiteur active le son volontairement via le bouton « Activer le son ». Aucune transcription n’a été faite : si la bande-son contient un message parlé, prévoir des sous-titres.
- Aucune citation n’est attribuée à Mme Saidou dans la copie du site ; les textes décrivent son rôle d’accueil et les engagements de la maison.
- Les visuels sont présentés comme ceux de la **cheffe du garage** conformément à la demande de la direction. Le site conserve par ailleurs « Direction : M. Madi » pour la ligne officielle de direction.

## Régénérer

Les scripts de préparation sont dans `tools/` (non versionné) : `nazifa-images.py` (Pillow 13), `nazifa-poster.mjs` (Playwright/Chrome), `nazifa-poster-convert.py`. Pour régénérer : repartir de `docs/media-src/nazifa-saidou-original.jpg` et de la vidéo source, puis vérifier les captures de `docs/accueil/apercus/`.
