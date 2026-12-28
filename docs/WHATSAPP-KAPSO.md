# WhatsApp Kapso — assistant CPS Maroua

**Mise en place :** 28 décembre 2026, 22 h (Africa/Douala)  
**Objet :** permettre au propriétaire de discuter avec l’assistant **CPS Maroua** depuis son WhatsApp, sans casser l’assistant **Pure Neem** qui utilise déjà le même projet Kapso.

---

## 1. Ce qui existe déjà (Pure Neem)

- Projet Kapso : **Default project** — https://app.kapso.ai/projects/66731304-a06c-41a5-a829-51981ac7e1d7
- Application OAuth connectée : **Pure Neem DSH** (accès personnalisé, propriétaire `gilles ngoh nkoulou`).
- Numéro : **Sandbox WhatsApp** (phone number ID `597907523413541`, WABA `2102230076919824`) — **aucun numéro de production** n’est connecté.
- Conversation existante avec le propriétaire : **NKOULOU** — `+237 682 507 624` — conversation ID `baf4e2e1-e861-487a-8ba7-524edccb8910`.
- Pont historique : `C:\Users\GNGOH\Pictures\NEEM OIL CLIENTS\kapso_bridge.py` + `kapso_call.py` (token OAuth et rafraîchissement automatique dans `reports\KAPSO-OAUTH-TOKEN.json`).
- Tâche planifiée Pure Neem : `Pont WhatsApp Kapso — relève des messages` — toutes les 15 min de 7 h à 22 h 45, dans la session Pure Neem (`session-5bdad91a…`).

## 2. Ce qui a été ajouté pour CPS Maroua

### Routage par préfixe

| Message entrant (WhatsApp) | Traitement |
|---|---|
| Commence par **`CPS`** ou **`GARAGE`** (ex. « CPS : où en est le devis ? », « [CPS] test ») | **Pont CPS Maroua** → cette session (contexte du garage) |
| Tout le reste (ex. « Parfait je suis fier de toi. ») | **Pont Pure Neem** — inchangé |

Le pont Pure Neem (`kapso_bridge.py`) **ignore** désormais les messages préfixés CPS/GARAGE et ne les marque pas traités. Le pont CPS les relève avec son propre état. Aucun message n’est traité deux fois.

### Pont CPS

- Script : `tools\whatsapp-cps\cps_bridge.py` (fichier non versionné, comme tout `tools\`).
- État : `tools\whatsapp-cps\state\CPS-KAPSO-STATE.json`.
- Journal : `tools\whatsapp-cps\state\CPS-KAPSO-BRIDGE.log`.
- Réutilise `kapso_call.py` et le token OAuth de `C:\Users\GNGOH\Pictures\NEEM OIL CLIENTS\reports\KAPSO-OAUTH-TOKEN.json` (import par chemin ; aucun token copié dans le dépôt).
- Le script envoie via `send_whatsapp_message` avec l’identifiant de conversation détecté dans le message entrant.
- Filtre testé : `CPS test`, `[CPS] bonjour`, `Garage: devis ?`, `CPS` → CPS ; `Bonjour Gilles`, `Parfait je suis fier de toi.` → Pure Neem.

### Tâche planifiée CPS

- **Titre :** `Pont WhatsApp Kapso — CPS Maroua`
- **ID :** `schedule-ce4e5760-b190-4b02-8c7c-036ce0349c91`
- **Rythme :** toutes les 15 min, de 7 h 05 à 22 h 50 (Africa/Douala), soit **5 minutes après** le pont Pure Neem (:00/:15/:30/:45) — même cadence, mais décalée pour éviter que les deux scripts renouvellent le jeton OAuth partagé au même instant.
- **Cible :** cette session (assistant CPS Maroua / garage).
- **Prompt :** exécute `cps_bridge.py poll` (chemin complet du script fourni dans le prompt) ; si `NO_MESSAGES`, répond `📭 KAPSO CPS: aucun nouveau message.` et s’arrête ; sinon, pour chaque message préfixé CPS, répond via `cps_bridge.py reply <id> "<réponse>"` avec la signature « — Assistant CPS Maroua ». Les messages Pure Neem ne sont pas traités ici.

### Message d’activation envoyé

Le 28/12 à 22 h 07, un message a été envoyé au propriétaire dans la conversation NKOULOU :

> CPS — pont WhatsApp activé ✅  
> Écris-moi ici en commençant par « CPS » pour parler à l'assistant du garage (ex. « CPS : où en est le devis ? »).  
> Sans le préfixe CPS, c'est l'assistant Pure Neem qui répond.  
> — Assistant CPS Maroua

Accusé API : `message_id ec5b0295-6de4-405d-8240-e06640114f5a`, HTTP 200, conversation `baf4e2e1-e861-487a-8ba7-524edccb8910`.

**Réponse du propriétaire (22 h 08, sans préfixe) :** « Parfait et si je veux parler du pure neem je fais comment ? » — le message avait été envoyé en réponse à l’activation, sans préfixe CPS. Pour éviter une réponse Pure Neem hors contexte et un doublon :
- réponse envoyée depuis le pont CPS (message `c590d140-e5d2-43d6-bb08-f2fa45d05ba2`, HTTP 200) :
  > Pour Pure Neem : écris simplement ici, sans préfixe — c'est l'assistant Pure Neem qui répond.  
  > Pour le garage CPS Maroua : commence ton message par « CPS » (ex. « CPS : où en est le devis ? »), et c'est l'assistant CPS qui te répond.  
  > — Assistant CPS Maroua
- ce message entrant a été marqué traité dans l’état Pure Neem (`KAPSO-BRIDGE-STATE.json`, sauvegarde `KAPSO-BRIDGE-STATE.json.bak-20261228-cps-routage`) afin que son pont ne réponde pas en double.

**Acquittement du propriétaire (22 h 10, sans préfixe) :** « Parfait c'est compris merci » (`b2ce91ca-3e08-43d3-b3d1-aabd06fd2159`) — simple accusé de réception du message de routage. Il a été marqué traité dans l’état Pure Neem (`KAPSO-BRIDGE-STATE.json`, sauvegarde `KAPSO-BRIDGE-STATE.json.bak-20261228-cps-merci`) pour éviter une réponse Pure Neem hors contexte ; aucune réponse supplémentaire n’a été envoyée.

**Règle pratique à retenir :** message commençant par `CPS` ou `GARAGE` → assistant CPS Maroua ; tout autre message → assistant Pure Neem. Si le propriétaire répond sans préfixe à un message du pont CPS, le message part vers Pure Neem : il faut soit préfixer, soit répondre depuis DSH.

---

## 3. Mode d’emploi

1. Sur WhatsApp, ouvrir la conversation du **Sandbox WhatsApp Kapso** (celle où l’assistant Pure Neem écrit déjà — contact **NKOULOU**).
2. Écrire un message **commençant par `CPS`** :
   - `CPS test`
   - `CPS : où en est le devis de l'OR-2026-014 ?`
   - `CPS : peux-tu me montrer les factures en attente ?`
3. Attendre la prochaine relève (toutes les 15 min ; jusqu’à 14 min de délai) : l’assistant CPS répond dans la même conversation.
4. Sans préfixe, le message part à l’assistant Pure Neem (comportement normal).

### Depuis DSH (cette session)

- Lire les derniers messages (**lecture seule**) :
  ```powershell
  $py = 'C:\Users\GNGOH\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe'
  $env:PYTHONIOENCODING = 'utf-8'
  & $py tools\whatsapp-cps\cps_bridge.py status 10
  ```
- Envoyer un message (à utiliser quand le propriétaire le demande) :
  ```powershell
  & $py tools\whatsapp-cps\cps_bridge.py send baf4e2e1-e861-487a-8ba7-524edccb8910 "texte"
  ```
- **Ne pas lancer `poll` à la main** en dehors d’un tour planifié : `poll` avance `last_inbound_at` et met les messages en attente ; le tour planifié suivant ne les verrait plus. Pour un déclenchement manuel, exécuter `poll` **puis** répondre dans le même tour (comme le fait la tâche planifiée).

---

## 4. Limites et points de vigilance

- **Sandbox uniquement** : ce canal passe par le numéro Sandbox WhatsApp Kapso (pas un numéro de production). Pour un vrai numéro dédié CPS, il faudra connecter un numéro dans Kapso (choix à faire par le propriétaire).
- **Préfixe obligatoire** : sans `CPS` / `GARAGE`, le message reste traité par l’assistant Pure Neem. Pour un canal 100 % CPS sans préfixe, il faudra un projet Kapso/numéro séparé ou un autre routage.
- **Délai** : relève toutes les 15 min, uniquement quand DeepSeek Harness est en marche.
- **Texte** : les notes vocales et médias sans légende ne sont pas traités (demander une version texte).
- **OAuth partagé** : le pont CPS réutilise le token de l’application Kapso « Pure Neem DSH ». Révoquer cette application dans Kapso coupe les deux ponts. Les relèves sont décalées de 5 min (Pure Neem : :00/:15/:30/:45 ; CPS : :05/:20/:35/:50) pour limiter les rafraîchissements simultanés ; le renouvellement du jeton n’est pas verrouillé entre processus.
- **Sécurité** : ne jamais copier le token OAuth, les clés API ou les secrets dans le dépôt, les docs ou les messages. Les fichiers d’état/journaux sont dans `tools/` (non versionné).
- **Sauvegarde** : l’ancienne version de `kapso_bridge.py` est dans `kapso_bridge.py.bak-20261228-cps`.
- **Réversibilité** : supprimer la tâche `schedule-ce4e57…` et retirer le filtre CPS de `kapso_bridge.py` remet le fonctionnement Pure Neem d’origine.

---

## 5. Vérifications faites

- `py_compile` OK sur les deux ponts.
- Tests unitaires du filtre (CPS/GARAGE vs autres) : 14/14 OK.
- `cps_bridge.py status 5` : lecture MCP OK ; message d’activation visible en sortie dans la conversation NKOULOU.
- Envois d’activation et de clarification : HTTP 200, identifiants de message retournés (voir §2) ; messages visibles dans `status`.
- Acquittement de 22 h 10 neutralisé côté Pure Neem (19 messages traités, 0 en attente) pour éviter une réponse hors contexte.
- Relève de contrôle le 28/12 à 22 h 14, avec le chemin complet du script : `poll` → `NO_MESSAGES` (aucun message préfixé CPS à ce moment), état `CPS-KAPSO-STATE.json` créé, 0 message en attente ; le curseur `last_inbound_at` n’a pas été avancé, donc le premier message CPS réel sera bien relevé.
- Tâche planifiée CPS : créée, active, prochaine exécution **28/12/2026 22:20** (Africa/Douala) ; décalée de 5 min par rapport à Pure Neem pour éviter un renouvellement OAuth simultané. Le prompt utilise le chemin complet du script et de l’éventuel fichier de réponse.
- **À confirmer par un vrai message** : envoyer « CPS test » sur WhatsApp puis vérifier la réponse après la prochaine relève ; le journal `CPS-KAPSO-BRIDGE.log` et `CPS-KAPSO-STATE.json` l’attesteront.

---

## 6. Fichiers

| Fichier | Rôle |
|---|---|
| `C:\Users\GNGOH\Pictures\NEEM OIL CLIENTS\kapso_bridge.py` | Pont Pure Neem — filtre CPS ajouté (ignore et ne marque pas les messages CPS) |
| `C:\Users\GNGOH\Pictures\NEEM OIL CLIENTS\kapso_bridge.py.bak-20261228-cps` | Sauvegarde avant modification |
| `C:\Users\GNGOH\Pictures\NEEM OIL CLIENTS\kapso_call.py` | Client MCP Kapso (OAuth + refresh) |
| `tools\whatsapp-cps\cps_bridge.py` | Pont CPS Maroua (filtre CPS/GARAGE, état et log dédiés) |
| `tools\whatsapp-cps\state\` | État, journal, (futurs) messages en attente |
| `docs\WHATSAPP-KAPSO.md` | Ce document |
