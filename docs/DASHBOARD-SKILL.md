# Skill `dashboard` — téléchargement, installation et audit du dashboard CPS

**Date :** 20 décembre 2026  
**Skill installé :** `dashboard` — [ericrisco/rsc-harness](https://github.com/ericrisco/rsc-harness/tree/main/skills/dashboard)  
**Licence :** MIT · **Commit épinglé :** `3ecb84587033db36d2fc2ddde7079d82ece605cd`  
**Provenance complète :** [`.agents/skills/dashboard/SOURCE.md`](../.agents/skills/dashboard/SOURCE.md)

---

## 1. Ce qui a été téléchargé

| Emplacement | Contenu |
|---|---|
| `.agents/skills/dashboard/` | Version versionnée dans le dépôt |
| `~/.dsh/skills/dashboard/` | Copie globale DSH — le skill apparaît désormais dans le catalogue sous le nom **`dashboard`** |
| `SKILL.md` | Méthode : north-star, budget de tuiles, Decision Test, cadrage de chaque tuile, choix de graphique |
| `references/chart-selection.md` | Matrice complète type de question → graphique + pièges |
| `references/tile-schema.md` | Schéma commenté de `dashboard.yaml` et ce que vérifie le script |
| `scripts/verify.sh` | Contrôle **read-only** de la forme/discipline du manifeste |
| `evals/` | Cas de déclenchement et de non-déclenchement (lisibles, non exécutés automatiquement) |
| `LICENSE` | MIT (Eric Risco, 2026) |

**Pourquoi ce choix :** 744 étoiles, MIT, dépôt actif (dernière mise à jour 19/12/2026), 107 forks, skill dédié au **dashboard de décision** avec eval set et script de contrôle. Les alternatives ont été examinées :

- `dashboard-builder` (déjà installé localement) : bon pour Grafana/SigNoz, pas pour la composition visuelle d'un dashboard applicatif ; conservé en complément.
- `dashboard-design` de JonathanKHobson/working-tools-plugins : contenu très riche, mais **AGPL-3.0** et dépôt à 0 étoile créé en octobre 2026 → non installé pour ne pas introduire de copyleft dans un dépôt privé sans décision explicite.
- `business-intelligence` de borghei/Claude-Skills : trop large (BI/ETL), moins centré sur la lecture en 5 secondes.

**Vérification de sécurité :** tous les fichiers ont été lus avant copie. Aucun appel réseau caché, aucune manipulation d'identifiants, aucune installation de paquet. `verify.sh` ne fait que lire un YAML via Python/PyYAML. Aucun code du skill n'est chargé par l'application : c'est de la documentation Markdown.

---

## 2. Application immédiate : le contrat `dashboard.yaml`

Le skill impose un artefact vérifiable. Le contrat CPS a été produit : [`docs/dashboard/dashboard.yaml`](dashboard/dashboard.yaml).

- **7 tuiles**, une seule north-star : **Dossiers en mouvement** (7).
- Tuiles : dossiers en mouvement (north-star), dossiers en attente (5), dossiers en bon de commande (3), encaissé ce mois (99 500 FCFA), reste à encaisser (35 000 FCFA), ruptures de stock (0), picklists à valider (0).
- Chaque tuile porte : métrique, graphique, source de donnée, unité, **comparaison**, delta, propriétaire, cadence, **décision**.
- Les seuils (`status_logic`) sont explicitement marqués **proposés** : aucun objectif n'est inventé.
- Les comparaisons de dossiers utilisent le snapshot observé du 19/12 ; c'est noté dans le manifeste, car il n'existe pas encore d'historique quotidien.

**Validation exécutée :**

```text
verify: PASS — 'docs/dashboard/dashboard.yaml' has 7 tile(s), one north-star,
all required fields, no banned charts.
```

Sur Windows, `verify.sh` a été lancé via Git Bash avec un shim local `python3` (non versionné) et PyYAML 6.0.3.

---

## 3. Audit du dashboard actuel avec le skill

### Ce qui est déjà aligné

| Critère du skill | Dashboard actuel |
|---|---|
| Décision d'abord | « À traiter maintenant » : chaque ligne mène à une file ; les dossiers en mouvement mènent à l'OR |
| Données réelles, pas de vanité | Aucun objectif inventé ; comparaison caisse réelle (mois précédent) ; zéro = état distinct |
| Graphiques | Pas de jauge, pas de camembert, pas de double axe ; barres mensuelles, champ de stock, barres de progression |
| Au-delà du nombre | Dernier encaissement, prochaine échéance, délai, client, plaque, étape |
| Hiérarchie | Cockpit plein écran, puis caisse + priorités, puis flux + stock/raccourcis |
| Mobile | Priorités avant caisse ; aucun débordement ; mouvement réduit |
| Accessibilité | Focus clavier sur le graphique, `aria-live`, libellés explicites, `role="img"` sur les progressions |
| Rafraîchissement | Auto 60 s + manuel ; cadence affichée |

### Écarts et ce que le skill recommande

| # | Constat | Recommandation | Priorité |
|---|---|---|---|
| 1 | **La north-star n'est pas un bloc numérique unique en haut à gauche** : « 7 dossiers en mouvement » est dans une phrase sous le couvert du titre | Créer un vrai **bloc north-star** en haut à gauche : grand **7**, libellé « dossiers en mouvement », delta (dès qu'un historique existe), propriétaire. Le titre peut rester au-dessus ou être remplacé par « 7 dossiers en mouvement. » | **P1** |
| 2 | Seule la caisse a une comparaison réelle (mois précédent). Les dossiers actifs, attentes et bons de commande n'ont pas de delta | Enregistrer un **snapshot quotidien** (ou horaire) des compteurs (table légère ou rapport enregistré) pour afficher un vrai « +1 vs hier ». En attendant : le contrat utilise le snapshot 19/12 et le footer affiche les fiches ouvertes du mois (6 vs 5 en novembre) | **P1** |
| 3 | **Pas de cibles ni de seuils validés** : on ne peut pas dire si 7 dossiers actifs ou 99 500 FCFA est « bon » | Atelier avec le gérant : objectif de caisse mensuel, seuil de charge atelier, délai max par étape. Les règles proposées dans `dashboard.yaml` servent de point de départ | **P1** |
| 4 | **La couleur ambre porte deux sens** : statut d'attention (priorités, échéance) et « mois en cours / étape active » | Réserver ambre/rouge/vert au **statut** ; utiliser le vert sage ou le blanc pour « mois en cours » et « étape active ». À arbitrer avec l'identité jaune signal CPS | P2 |
| 5 | **Barres verticales pour une série temporelle** : le skill préfère ligne/aire pour une tendance ; ici 5 mois sont à zéro | Conserver les barres pour l'instant (elles montrent les zéros explicitement) ; repasser en ligne/aire quand 3–4 mois seront actifs, ou proposer un basculement | P2 |
| 6 | Beaucoup de blocs secondaires visibles (stock, derniers mouvements, raccourcis) peuvent concurrencer les 7 tuiles | Les garder **sous la ligne de flottaison** (c'est déjà le cas) et les considérer comme drill-down ; ne pas en ajouter | P2 |
| 7 | Propriétaire et cadence de rafraîchissement ne sont pas visibles par tuile | Afficher un propriétaire de file (« Responsable atelier », « Gérant », « Magasinier ») et une cadence ; le manifeste les définit déjà | P2 |
| 8 | Le cumul 7 mois est un compteur toujours croissant | Le garder comme **contexte secondaire** (c'est déjà un petit chiffre à côté de la caisse), pas comme tuile principale ; la north-star reste une mesure qui peut baisser | — |

### Verdict synthétique

Le dashboard actuel passe la majorité des critères : **données réelles, décisions explicites, pas de graphiques interdits, une lecture mobile nette**. Le skill met le doigt sur **trois manques structurants** : une north-star visuellement unique, un historique pour comparer les flux, et des seuils validés. Ce n'est pas un problème de style : c'est le passage d'un « beau cockpit » à un **outil de pilotage mesurable**.

---

## 4. Ce que je propose d'appliquer ensuite

1. **Bloc north-star dans le cockpit** : grand compteur lisible en 1 seconde, avec sous-titre « 2 en cours · 5 en attente » et, dès que l'historique sera en place, delta vs hier. Le rail des 9 étapes reste juste en dessous.
2. **Historique quotidien des compteurs** : un enregistrement par jour (date, actifs, en attente, en cours, étape, encaissé, impayés, ruptures) ; le dashboard peut alors afficher de vrais deltas et une micro-tendance sur 14 jours, sans toucher aux données métier existantes.
3. **Atelier « seuils & cibles »** avec le gérant : objectif de caisse, seuils d'alerte, délai par étape. On reporte ces valeurs dans `dashboard.yaml` et dans Paramètres.
4. **Sémantique des couleurs** : ambre uniquement pour l'attention, sage pour la progression ; vérifier le contraste dans les deux thèmes.
5. **Détails sur demande** : replier « Stock atelier », « Derniers mouvements » et « Raccourcis » derrière un bouton Détails pour garder l'écran de décision à 7 tuiles maximum.
6. **Mode écran atelier** : même contrat, plein écran, cadence 15 s, typographie agrandie.

*Statut : le skill est installé et le contrat passe `verify.sh`. Aucune modification d'interface n'a été faite dans ce tour — le dashboard en production reste celui validé précédemment.*

---

## 5. Fichiers

| Fichier | Rôle |
|---|---|
| `.agents/skills/dashboard/` | Skill épinglé + licence + `SOURCE.md` |
| `~/.dsh/skills/dashboard/` | Copie globale active dans le catalogue |
| `docs/dashboard/dashboard.yaml` | Contrat de KPI CPS — 7 tuiles, 1 north-star — `verify.sh` PASS |
| `docs/DASHBOARD-SKILL.md` | Ce document : provenance, audit, pistes |
| `docs/DESIGN-DASHBOARD.md` | Design du dashboard en production |

### Sources

- [ericrisco/rsc-harness — skills/dashboard](https://github.com/ericrisco/rsc-harness/tree/main/skills/dashboard)
- [SKILL.md](https://github.com/ericrisco/rsc-harness/blob/main/skills/dashboard/SKILL.md)
- [chart-selection.md](https://github.com/ericrisco/rsc-harness/blob/main/skills/dashboard/references/chart-selection.md)
- [tile-schema.md](https://github.com/ericrisco/rsc-harness/blob/main/skills/dashboard/references/tile-schema.md)
- [verify.sh](https://github.com/ericrisco/rsc-harness/blob/main/skills/dashboard/scripts/verify.sh)
- [Licence MIT du dépôt](https://github.com/ericrisco/rsc-harness/blob/main/LICENSE)
