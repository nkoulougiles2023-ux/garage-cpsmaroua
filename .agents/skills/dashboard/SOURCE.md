# Provenance — skill `dashboard`

**Téléchargé le :** 20 décembre 2026  
**Source :** [ericrisco/rsc-harness — skills/dashboard](https://github.com/ericrisco/rsc-harness/tree/main/skills/dashboard)  
**Commit épinglé :** `3ecb84587033db36d2fc2ddde7079d82ece605cd` (dernier commit touchant `skills/dashboard`, 29/07/2026)  
**Licence :** MIT — copyright (c) 2026 Eric Risco. Le texte complet est conservé dans [`LICENSE`](LICENSE).

## Pourquoi ce skill

Recherche effectuée avec `skill-scout` (sources locales + GitHub/web) :

| Candidat | Source | Licence / traction | Décision |
|---|---|---|---|
| **`dashboard`** | [ericrisco/rsc-harness](https://github.com/ericrisco/rsc-harness) | **MIT**, 744 ★, dépôt mis à jour le 19/12/2026, 744 watchers, 107 forks | **Installé** |
| `dashboard-builder` | déjà installé localement (ECC) | local | Conservé : complémentaire, orienté monitoring Grafana/SigNoz, pas design de KPI |
| `dashboard-design` | [JonathanKHobson/working-tools-plugins](https://github.com/JonathanKHobson/working-tools-plugins) | AGPL-3.0, 0 ★, dépôt créé en octobre 2026 | Non installé : licence copyleft et traction nulle ; excellent contenu de référence mais risque juridique pour un dépôt privé |
| `business-intelligence` | borghei/Claude-Skills | non retenu | Trop large (BI/ETL), moins centré sur la composition d'un écran |

Le skill retenu apporte exactement ce qui manquait après le redesign : la **discipline KPI** — une north-star, 5 à 9 tuiles, une décision par tuile, un comparatif, un propriétaire, une cadence de rafraîchissement, un choix de graphique justifié, un artefact vérifiable (`dashboard.yaml`) et un script de contrôle.

## Contenu installé

| Fichier | SHA-256 |
|---|---|
| `SKILL.md` | `29725e5e71a879fccbafb5edceb2853fe2f4623a805174a889607fdc96d6b177` |
| `references/chart-selection.md` | `ce7e591773d15c28c4bd394120e32bb3ae3b90c794238b3fa4199c605383dfa4` |
| `references/tile-schema.md` | `b37fbf604e966bad259473eddd65eeb873dbc47c12221e768e77da6e88f827f8` |
| `scripts/verify.sh` | `ce3d63371d174767143826df0e49c076240c1ac8085bd7d9cb92ed683350c5ba` |
| `evals/README.md` | `e227339ed75be0721274c14100698b140ca57a311ece0e9956fb70b8b6916901` |
| `evals/cases.yaml` | `6198238ff6791d42ea5e907a197cdf35bf2e68e95c51e5c3f972081154eda08e` |
| `LICENSE` | `39a5064c7cf5b55a0a61667267b3c20cbd326af1d2a591b21349c5734eb5e4af` |

Aucun fichier n'a été modifié après téléchargement. Seul `SOURCE.md` a été ajouté.

## Vérification de sécurité avant installation

- Tous les fichiers ont été lus avant copie.
- Aucune instruction cachée, aucun appel réseau, aucune manipulation d'identifiants, aucune installation de paquet.
- `scripts/verify.sh` est **read-only** : il lit un `dashboard.yaml`, vérifie sa forme via `python3` + PyYAML, puis sort. Aucune écriture, aucun accès réseau.
- Les évaluations (`evals/`) sont des cas de test lisibles, non exécutés automatiquement.
- Le skill est installé comme documentation Markdown uniquement — aucun code exécutable n'est chargé par l'application CPS.
- Licence MIT conservée ; l'attribution figure ici et dans `LICENSE`.

## Emplacements

- Versionnée dans le projet : `.agents/skills/dashboard/`
- Copie globale DSH : `~/.dsh/skills/dashboard/`
- Le catalogue de la session expose maintenant **`dashboard`** et **`dashboard-builder`** (complémentaires).

## Utilisation sur le projet

- Contrat CPS produit : [`docs/dashboard/dashboard.yaml`](../../../docs/dashboard/dashboard.yaml)
- Audit et propositions : [`docs/DASHBOARD-SKILL.md`](../../../docs/DASHBOARD-SKILL.md)
- Contrôle exécuté : `scripts/verify.sh docs/dashboard/dashboard.yaml` → **PASS** (7 tuiles, une north-star, champs requis présents, aucun graphique interdit).
- Sur cette machine Windows, le script a tourné via Git Bash avec un shim `python3` local (non versionné, dans `tools/`), PyYAML 6.0.3 étant installé.
