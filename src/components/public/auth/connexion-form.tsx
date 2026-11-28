"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";

export function ConnexionForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const resultat = await signIn("credentials", {
        email: email.trim(),
        password: motDePasse,
        redirect: false,
      });

      if (resultat?.error) {
        setErreur("E-mail ou mot de passe incorrect, ou compte désactivé.");
        setChargement(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErreur("Connexion impossible pour le moment. Réessayez.");
      setChargement(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={envoyer} noValidate>
        <div className="field">
          <label className="label" htmlFor="email">
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            placeholder="vous@exemple.cm"
            value={email}
            onChange={(evenement) => setEmail(evenement.target.value)}
            required
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="password">
            Mot de passe
          </label>
          <div className="password-wrap">
            <input
              id="password"
              name="password"
              type={voir ? "text" : "password"}
              className="input"
              autoComplete="current-password"
              value={motDePasse}
              onChange={(evenement) => setMotDePasse(evenement.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setVoir((v) => !v)}
              aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {voir ? (
                <EyeOff size={17} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Eye size={17} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {erreur && (
          <div className="auth-message is-error" role="alert">
            {erreur}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={chargement}>
          {chargement ? (
            <>
              <Loader2 size={16} strokeWidth={2} className="spin" aria-hidden="true" />
              Connexion…
            </>
          ) : (
            <>
              <LogIn size={16} strokeWidth={2} aria-hidden="true" />
              Se connecter
            </>
          )}
        </button>
      </form>

      <div className="auth-links">
        <Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
        <Link href="/inscription">Créer un compte client</Link>
      </div>

      <p className="auth-note">
        Les comptes du personnel (réception, magasin, contrôle, administration) sont
        créés par l&apos;administrateur de l&apos;atelier. Un compte désactivé ne peut pas
        se connecter : contactez l&apos;administrateur.
      </p>
    </>
  );
}
