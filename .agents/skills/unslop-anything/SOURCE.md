# Provenance — skill `unslop-anything`

**Téléchargé le :** 20 décembre 2026  
**Source :** [erkamyaman/unslop-anything](https://github.com/erkamyaman/unslop-anything)  
**Skill :** [skills/unslop-anything](https://github.com/erkamyaman/unslop-anything/tree/main/skills/unslop-anything)  
**Commit épinglé :** `129a45e2b3206fc3a97777e73ff37f93091fac74` (20/12/2026, `fix(detect): end hover-scale and arbitrary loops at a token boundary`)  
**Licence :** MIT — copyright (c) 2026 Erkam Yaman. Texte complet dans `LICENSE`.

## Pourquoi ce skill

Le skill demandé (« unslop anything ») existe sous le nom exact **`unslop-anything`**. Il est dédié aux interfaces web/mobile qui « sentent l'IA » : il cherche d'abord ce qui gêne la tâche (contrôles déplacés, listes lentes, états manquants), puis les tics de génération (dégradés violets, étiquettes capitales, cartes identiques, copy générique), et propose un traitement par passes.

- **4 676 ★** au moment du téléchargement, 410 forks, dépôt actif (poussé le 20/12/2026).
- **MIT**, créé le 09/11/2026, 11 issues ouvertes.
- 4 commandes utiles : `review`, `treat`, `scan`, `chart` + `style`.
- Détecteur déterministe (règles nommées + références), script de vérification du câblage (`record.js`), evals et tests.

Alternatives regardées : `seira-14/unslop` (prose+UI+code, moins centré UI), `heydamir/unslop` (skill UI historique, pas la demande « unslop-anything »), `avivgerz-hue/unslop` (linter UI avec presets). **`erkamyaman/unslop-anything`** est le projet nommé explicitement, le plus suivi et le plus récent.

## Vérification de sécurité avant installation

- Tous les fichiers ont été lus ou inspectés avant copie.
- Scripts inspectés : `detect.js` (lecture de fichiers + AST/expressions régulières, aucun réseau ni sous-processus), `record.js` (écrit `.unslop-anything/wiring.json`), `hook.js` (état temporaire dans le dossier temporaire système), `dom-probe.js`.
- Aucun `child_process`, aucun appel réseau, aucune lecture d'identifiants, aucune installation de paquet dans les scripts du skill.
- Les instructions sont du Markdown ; aucun code n'est chargé par l'application CPS.
- Le détecteur a été exécuté uniquement sur nos fichiers UI, avec sortie JSON, sans modifier le dépôt.
- Licence MIT conservée ; attribution dans ce fichier et dans `LICENSE`.

## Emplacements

- Versionné : `.agents/skills/unslop-anything/`
- Copie globale DSH : `~/.dsh/skills/unslop-anything/`
- Le catalogue de la session expose maintenant **`unslop-anything`**.

## Utilisation sur CPS

- Scan ciblé exécuté le 20/12/2026 sur les nouveaux écrans (postes réception/contrôle, formulaire fiche 01, `postes.css`) :
  `node .agents/skills/unslop-anything/scripts/detect.js "src/components/postes" "src/components/processus/nouveau-dossier-form.tsx" "src/app/(app)/reception/dashboard/page.tsx" "src/app/(app)/controleur/page.tsx" "src/app/postes.css" --platform web --json`
- 7 fichiers analysés, **21 signalements**, tous de sévérité `minor` : 7 étiquettes en capitales espacées (choix de marque Sage Garden), 6 points médians/ponctuation de métadonnées (convention de l'app), 6 tirets cadratins dans la copy, 1 « hover-scale » (corrigé), 1 dispersion de rayons (assumée, système de cartes).
- Triage et suites : [`docs/AUDIT-UNSLOP.md`](../../../docs/AUDIT-UNSLOP.md)
- Le détecteur n'est pas un juge de vérité : chaque signalement a été relu dans son contexte ; aucun n'était un bug bloquant.

## Empreintes SHA-256

| Fichier | SHA-256 |
|---|---|
| `agents/openai.yaml` | `9128f4913a4bb870e3d046a73f97a4e9414c3a585b393ee1a086ddf919f1d93c` |
| `LICENSE` | `4cf168edf06fa6ee377555f71f9a68daefb8c0233453612086ba7a63370d05f4` |
| `reference/android.md` | `713a93d1b298c78e7ad52f4a82b97c1777103d976075a1d8271547f68db1a365` |
| `reference/chart.md` | `e84f5fb1a692ae8a41fbc99abf6190a879dbe3eefb3a06e18caa8bf6b7f4df8c` |
| `reference/ios.md` | `c756f8f8a24f10df7a061330f489512d6beaa9692de71782d5aefbb077764377` |
| `reference/performance.md` | `475a12d8b75152f2ea099b9bc7902eb5681b16add051cd4d31a1d51727281159` |
| `reference/profiles.md` | `d0a30a31fae87b6911a494b3d35395a05e94387b368a9affb6c4112b75a9b882` |
| `reference/report.md` | `5ba85840146e17f601a0bee356c2ab4bb79bad987e35bb29ccf3ffbaee3b9a2d` |
| `reference/rtl.md` | `c43e4822f2ddade84265b0ea8ec50cdd4ba697a2e4043381879cd39f5a3cb54e` |
| `reference/stacks.md` | `a375e15d3d890da0eb69e0af332512f5836448ab29487415aedae5da021096e6` |
| `reference/styles.md` | `92e73b7a005b4b4e8a316321993a33ffa0688a362c8afa6b4a140b97e6705a0c` |
| `reference/styles/editorial.md` | `6a4b545fb399ebecced2a87d3d406827785cbecfa35b9a2fd674b9bab49f3567` |
| `reference/styles/ios-native.md` | `491a97fdac6ffe848cd7c0c54ab46b8ea2d085e513fac84c83773e4b138b5dcb` |
| `reference/styles/material-you.md` | `bfe7ff86c8fee7d5ac413845c79591f9575f280ab9fc3bb98af877339e7f6000` |
| `reference/styles/monochrome.md` | `19e9eed1517afd4783bfc26d6f4b0fa4d18a06a47a031675657a755534ff923a` |
| `reference/tells.md` | `2887cc1d93530cb0b826c64b3fd1d416390aae01bf52a6a8da8cb1c5d4e8a957` |
| `reference/treatment.md` | `e8131061e13974d104d993095f4ca29598b8da76037be5d286be11b18ccb132a` |
| `reference/web.md` | `127b9a324bed6a9e5a43b4efe5478169ddc15fa1006527212e7e75e4017cc611` |
| `scripts/detect.js` | `5da723b04415a79d85ffbc29ce4dd478a406c05afa04c59df67600225dccbc70` |
| `scripts/dom-probe.js` | `057085fb9190723d50ef93f9f497d95eff93076014647d0883ff1e0f59ec85bb` |
| `scripts/hook.js` | `a4c720c6dbb4138b6e4eccbace406ef57a6433b86e05deec6eb6904dc23528ac` |
| `scripts/package.json` | `8005a3491db7d92f36ac66369861589f9c47123d3a7c71e643fc2c06168cd45a` |
| `scripts/record.js` | `fb80600c2eb1cf42ad1a800658d023faa89e88d26c4cd8bb89c47c169f43982a` |
| `SKILL.md` | `2660fd9b6f1284ca53c731b0dcf116e2bbc571674c134c4e166e92ef097c5bdc` |
