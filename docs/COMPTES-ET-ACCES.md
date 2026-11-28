# Comptes, connexion et mots de passe — CPS Maroua

## Adresse de connexion

- Site public : `https://garage-cpsmaroua.vercel.app`
- Connexion : `https://garage-cpsmaroua.vercel.app/connexion`
- Création de compte client : `https://garage-cpsmaroua.vercel.app/inscription`
- Mot de passe oublié : `https://garage-cpsmaroua.vercel.app/mot-de-passe-oublie`

## Comptes du personnel (créés par le script de seed)

> **Mot de passe temporaire commun : `admin123`**
> À changer dès la première connexion : menu **Mon compte → Mot de passe** (ou `/mon-compte`).

| Rôle | Nom affiché | E-mail | Mot de passe |
|---|---|---|---|
| Administrateur | CPS Admin | `admin@cpsmaroua.cm` | `admin123` |
| Contrôleur (chef d'atelier) | Chef Contrôleur | `controleur@cpsmaroua.cm` | `admin123` |
| Réceptionniste | Agent Réception | `reception@cpsmaroua.cm` | `admin123` |
| Magasinier | Agent Magasinier | `magasin@cpsmaroua.cm` | `admin123` |

## Compte client de démonstration

| Rôle | Nom | E-mail | Mot de passe |
|---|---|---|---|
| Client | Client Démo | `client@cpsmaroua.cm` | `client123` |

## Changer un mot de passe

1. Se connecter.
2. Ouvrir **Mon compte** (`/mon-compte`) — visible dans la barre latérale et par l'icône
   de compte dans l'en-tête.
3. Renseigner le mot de passe actuel + le nouveau (8 caractères minimum, au moins une
   lettre et un chiffre), puis enregistrer.

## Mot de passe oublié (sans e-mail de récupération)

La procédure se fait sur `/mot-de-passe-oublie` :

1. Saisir l'**e-mail du compte** et le **numéro de téléphone enregistré**.
2. L'application vérifie que les deux correspondent (fenêtre de 20 minutes).
3. Choisir le nouveau mot de passe, puis se connecter normalement.

Côté technique, le jeton est signé en HMAC-SHA256 (`NEXTAUTH_SECRET`) et expire au bout
de 20 minutes. Aucun service d'e-mail n'est requis.

## Réinitialisation par l'administrateur

Si la personne n'a plus accès à son e-mail ni à son téléphone :

1. Se connecter en **Administrateur**.
2. Aller dans **Utilisateurs**.
3. Cliquer sur **Mot de passe** sur la carte de la personne, saisir un mot de passe
   temporaire et l'enregistrer.
4. Communiquer le mot de passe temporaire à la personne, qui le changera ensuite depuis
   **Mon compte**.

## Création de comptes

- **Clients** : auto-inscription publique sur `/inscription` (rôle `CLIENT` créé
  automatiquement, rattaché au dossier client existant si le téléphone est déjà connu
  de l'atelier).
- **Personnel** : créé uniquement par un administrateur depuis **Utilisateurs**
  (`/utilisateurs`) avec le rôle approprié (réceptionniste, magasinier, contrôleur).
  Les permissions par page se règlent ensuite sur chaque compte.
- Désactivation d'un compte : bouton d'activation/désactivation sur la carte utilisateur
  (un compte désactivé ne peut pas se connecter).

## Sécurité — à faire après le premier déploiement

1. Changer les 4 mots de passe du personnel (`admin123` est public).
2. Conserver `NEXTAUTH_SECRET` secret et ne jamais le modifier sans prévenir : le changer
   déconnecte toutes les sessions et invalide les jetons de réinitialisation en cours.
3. Les mots de passe sont hachés avec bcrypt (coût 12) ; personne à l'atelier ne peut les
   lire, seulement les réinitialiser.
