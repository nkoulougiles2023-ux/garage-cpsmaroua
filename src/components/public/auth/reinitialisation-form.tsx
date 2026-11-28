"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";

import {
  reinitialiserMotDePasse,
  verifierIdentiteEtPreparerReinitialisation,
} from "@/lib/actions/auth";

type Etape = "identite" | "nouveau" | "termine";

export function ReinitialisationForm() {
  const [etape, setEtape] = useState<Etape>("identite");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [jeton, setJeton] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function verifierIdentite(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const resultat = await verifierIdentiteEtPreparerReinitialisation({ email, telephone });
      if (!resultat.ok || !resultat.jeton) {
        setErreur(resultat.message);
        return;
      }
      setJeton(resultat.jeton);
      setMessage(resultat.message);
      setEtape("nouveau");
    } catch {
      setErreur("Vérification impossible pour le moment. Réessayez.");
    } finally {
      setChargement(false);
    }
  }

  async function enregistrer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const resultat = await reinitialiserMotDePasse({ jeton, motDePasse, confirmation });
      if (!resultat.ok) {
        setErreur(resultat.message);
        return;
      }
      setEtape("termine");
      setMessage(resultat.message);
    } catch {
      setErreur("Mise à jour impossible pour le moment. Réessayez.");
    } finally {
      setChargement(false);
    }
  }

  if (etape === "termine") {
    return (
      <div className="auth-form">
        <div className="auth-message is-ok" role="status">
          <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" style={{ flex: "none", marginTop: "0.05rem" }} />
          <span>{message}</span>
        </div>
        <Link href="/connexion" className="btn btn-primary">
          <KeyRound size={16} strokeWidth={2} aria-hidden="true" />
          Aller à la connexion
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="auth-steps" aria-hidden="true">
        <span className={etape === "identite" ? "is-active" : ""}>1 · Identité</span>
        <span className={etape === "nouveau" ? "is-active" : ""}>2 · Nouveau mot de passe</span>
      </div>

      {etape === "identite" ? (
        <form className="auth-form" onSubmit={verifierIdentite} noValidate>
          <p className="auth-note" style={{ marginTop: "0.9rem" }}>
            La vérification se fait avec l&apos;e-mail et le numéro de téléphone
            enregistrés sur votre compte. Aucun e-mail de récupération n&apos;est
            nécessaire.
          </p>

          <div className="field">
            <label className="label" htmlFor="email">Adresse e-mail du compte</label>
            <input
              id="email"
              type="email"
              className="input"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="telephone">Téléphone enregistré</label>
            <input
              id="telephone"
              className="input"
              inputMode="tel"
              autoComplete="tel"
              placeholder="6 94 44 49 35"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
            />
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
                Vérification…
              </>
            ) : (
              <>
                <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                Vérifier mon identité
              </>
            )}
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={enregistrer} noValidate>
          <div className="auth-message" role="status">
            <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" style={{ flex: "none", marginTop: "0.05rem" }} />
            <span>{message}</span>
          </div>

          <div className="field">
            <label className="label" htmlFor="motDePasse">Nouveau mot de passe</label>
            <div className="password-wrap">
              <input
                id="motDePasse"
                type={voir ? "text" : "password"}
                className="input"
                autoComplete="new-password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setVoir((v) => !v)}
                aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {voir ? <EyeOff size={17} strokeWidth={1.8} aria-hidden="true" /> : <Eye size={17} strokeWidth={1.8} aria-hidden="true" />}
              </button>
            </div>
            <span className="auth-note" style={{ marginTop: 0 }}>
              8 caractères minimum, avec au moins une lettre et un chiffre.
            </span>
          </div>

          <div className="field">
            <label className="label" htmlFor="confirmation">Confirmer le nouveau mot de passe</label>
            <input
              id="confirmation"
              type={voir ? "text" : "password"}
              className="input"
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
            />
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
                Enregistrement…
              </>
            ) : (
              <>
                <KeyRound size={16} strokeWidth={2} aria-hidden="true" />
                Enregistrer le nouveau mot de passe
              </>
            )}
          </button>
        </form>
      )}

      <div className="auth-links">
        <Link href="/connexion">Retour à la connexion</Link>
        <Link href="/inscription">Créer un compte</Link>
      </div>

      <p className="auth-note">
        Pas accès à votre e-mail ou à votre numéro ? L&apos;administrateur de
        l&apos;atelier peut réinitialiser votre mot de passe : appelez le{" "}
        <a href="tel:+237694444935" className="link">+237 694 44 49 35</a>.
      </p>
    </>
  );
}
