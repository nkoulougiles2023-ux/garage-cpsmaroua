# Audit anti-slop — skill `unslop-anything`

**Date :** 20 décembre 2026  
**Skill installé :** [`unslop-anything`](https://github.com/erkamyaman/unslop-anything) — commit `129a45e2b3206fc3a97777e73ff37f93091fac74`  
**Licence :** MIT (Erkam Yaman) — provenance et empreintes : [`.agents/skills/unslop-anything/SOURCE.md`](../.agents/skills/unslop-anything/SOURCE.md)

## 1. Installation

- Source : [erkamyaman/unslop-anything/skills/unslop-anything](https://github.com/erkamyaman/unslop-anything/tree/main/skills/unslop-anything) — **4 676 ★**, 410 forks, poussé le 20/12/2026.
- Installé dans `.agents/skills/unslop-anything/` et `~/.dsh/skills/unslop-anything/` ; le skill apparaît dans le catalogue DSH.
- Contenu : `SKILL.md`, 14 références (web, styles, tells, traitement, rapport…), `scripts/detect.js`, `record.js`, `hook.js`, `dom-probe.js`, evals.
- Vérification avant copie : scripts inspectés (lecture de fichiers, écriture de `.unslop-anything/wiring.json`, état de hook dans le dossier temporaire) ; **aucun réseau, aucun `child_process`, aucun identifiant, aucune installation de paquet**. Documentation Markdown uniquement côté runtime.

## 2. Scan exécuté

Commande, sur les écrans touchés par la rectification (postes réception/contrôle, fiche 01, styles) :

```text
node .agents/skills/unslop-anything/scripts/detect.js "src/components/postes" \
  "src/components/processus/nouveau-dossier-form.tsx" \
  "src/app/(app)/reception/dashboard/page.tsx" "src/app/(app)/controleur/page.tsx" \
  "src/app/postes.css" --platform web --json
```

Résultat : **7 fichiers analysés, 21 signalements, tous `minor`**.

| Règle | Occurrences | Triage |
|---|---|---|
| `template-punctuation` | 6 | Points médians et flèches dans les métadonnées. Convention déjà présente dans toute l’application (OR · plaque · client). Conservé : cela aide la lecture des lignes denses. |
| `em-dash` | 6 | Tirets cadratins dans des phrases descriptives. Conservés lorsqu’ils séparent deux idées ; aucun dans un titre ou un bouton. |
| `tracked-caps-label` | 7 | Étiquettes en capitales espacées (eyebrow du bandeau, libellés de groupes du formulaire). Choix de marque Sage Garden / CPS, pas une décoration ajoutée à chaque section. Conservé. |
| `hover-scale` | 1 | `translateY(-1px)` sur les cartes « À traiter maintenant ». **Corrigé** : remplacé par un changement de bordure/fond, sans déplacement. |
| `token-sprawl` | 1 | Nombre de rayons et de graisses dans `postes.css`. Assumé : échelle de cartes 1–1.75 rem du système existant. À factoriser si le fichier grossit. |

Aucun signalement de contraste, de focus, de bouton `div`, de contrôle inaccessible, de promesse de chargement ou de donnée inventée sur ces fichiers.

## 3. Lecture produit (scan uniquement, pas de revue scorée complète)

- **Première visite** : le bandeau nomme le poste et sa liste de fiches ; « À traiter maintenant » donne les gestes ; le registre numéroté reprend le dossier papier. La fiche 01 indique explicitement les deux aides (client, immatriculation).
- **Retour en urgence** : chaque priorité mène directement à l’étape du dossier ou à la file ; les PDF sont à un clic ; la fiche 01 manquante est accessible sur les dossiers existants.
- **Clavier / lecteur d’écran / mouvement réduit** : boutons et liens natifs, `aria-label` des suggestions et du graphique de poste, focus visible sur les actions et les suggestions, pas de survol obligatoire, `prefers-reduced-motion` respecté, textes alternatifs sur les rares icônes.
- **Téléphone** : 0 débordement à 390 px sur les deux postes ; le bandeau s’empile, le registre passe en deux colonnes puis les actions passent sous le texte. Le hero reste haut (≈ 1000 px) sur mobile ; acceptable pour un tableau de bord dense, à réduire si l’usage mobile devient principal.
- **Ce qui n’a pas été fait** : pas de profil de performance (aucun benchmark), pas de test lecteur d’écran réel, pas de revue complète des 13 PDF page par page ni des pages historiques. Le scan porte sur les fichiers listés, pas sur toute l’application.

## 4. Ce qui a été corrigé / non corrigé

- **Corrigé** : suppression du déplacement au survol des priorités (`hover-scale`).
- **Conservé après lecture** : ponctuation des métadonnées, tirets cadratins descriptifs, étiquettes de marque, échelle de rayons.
- **Non traité** : réduction du nombre de rayons (passe de refactorisation visuelle plus large) ; harmonisation de tous les tirets de l’application.

## 5. Conclusion

Le scan ne révèle **aucun problème bloquant** sur les nouveaux écrans. Les 20 signalements restants sont des tics de style mineurs, dont 13 relèvent de conventions de marque assumées. Le skill est installé et peut être relancé à tout moment (`review`, `treat`, `scan`, `chart`) ; aucun hook n’a été activé pour ne pas ajouter de dépendance au runtime.
