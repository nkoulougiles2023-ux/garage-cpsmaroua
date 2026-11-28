"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, Eye, EyeOff, Loader2, UserPlus } from "lucide-react";

import { inscrireClient } from "@/lib/actions/auth";

type Champs = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  motDePasse: string;
  confirmation: string;
};

const VIDE: Champs = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  motDePasse: "",
  confirmation: "",
};

export function InscriptionForm() {
  const router = useRouter();
  const [valeurs, setValeurs] = useState<Champs>(VIDE);
  const [erreur, setErreur] = useState("");
  const [erreurChamps, setErreurChamps] = useState<Record<string, string>>({});
  const [voir, setVoir] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [succes, setSucces] = useState(false);

  function modifier(cle: keyof Champs, valeur: string) {
    setValeurs((actuel) => ({ ...actuel, [cle]: valeur }));
  }

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreur("");
    setErreurChamps({});
    setChargement(true);

    try {
      const resultat = await inscrireClient(valeurs);
      if (!resultat.ok) {
        setErreur(resultat.message);
        setErreurChamps(resultat.champs ?? {});
        setChargement(false);
        return;
      }

      setSucces(true);
      const connexion = await signIn("credentials", {
        email: valeurs.email.trim(),
        password: valeurs.motDePasse,
        redirect: false,
      });

      if (connexion?.error) {
        router.push("/connexion?inscription=ok");
        return;
      }
      router.push("/mes-reparations");
      router.refresh();
    } catch {
      setErreur("Création impossible pour le moment. Réessayez.");
      setChargement(false);
    }
  }

  if (succes) {
    return (
      <div className="auth-message is-ok" style={{ marginTop: "1.1rem", alignItems: "flex-start" }}>
        <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" style={{ flex: "none", marginTop: "0.05rem" }} />
        <span>
          Votre compte est créé. Redirection vers votre espace…
          <br />
          <Link href="/connexion" className="link">Se connecter manuellement</Link>
        </span>
      </div>
    );
  }

  return (
    <>
      <form className="auth-form" onSubmit={envoyer} noValidate>
        <div className="field-row">
          <div className="field">
            <label className="label" htmlFor="prenom">Prénom</label>
            <input
              id="prenom"
              className="input"
              autoComplete="given-name"
              value={valeurs.prenom}
              onChange={(e) => modifier("prenom", e.target.value)}
              aria-invalid={Boolean(erreurChamps.prenom)}
              required
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="nom">Nom</label>
            <input
              id="nom"
              className="input"
              autoComplete="family-name"
              value={valeurs.nom}
              onChange={(e) => modifier("nom", e.target.value)}
              aria-invalid={Boolean(erreurChamps.nom)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            type="email"
            className="input"
            autoComplete="email"
            placeholder="vous@exemple.cm"
            value={valeurs.email}
            onChange={(e) => modifier("email", e.target.value)}
            aria-invalid={Boolean(erreurChamps.email)}
            required
          />
          {erreurChamps.email && <span className="field-error">{erreurChamps.email}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="telephone">Téléphone</label>
          <input
            id="telephone"
            className="input"
            inputMode="tel"
            autoComplete="tel"
            placeholder="6 94 44 49 35"
            value={valeurs.telephone}
            onChange={(e) => modifier("telephone", e.target.value)}
            aria-invalid={Boolean(erreurChamps.telephone)}
            required
          />
          {erreurChamps.telephone && <span className="field-error">{erreurChamps.telephone}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="motDePasse">Mot de passe</label>
          <div className="password-wrap">
            <input
              id="motDePasse"
              type={voir ? "text" : "password"}
              className="input"
              autoComplete="new-password"
              value={valeurs.motDePasse}
              onChange={(e) => modifier("motDePasse", e.target.value)}
              aria-invalid={Boolean(erreurChamps.motDePasse)}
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
          {erreurChamps.motDePasse ? (
            <span className="field-error">{erreurChamps.motDePasse}</span>
          ) : (
            <span className="auth-note" style={{ marginTop: 0 }}>
              8 caractères minimum, avec au moins une lettre et un chiffre.
            </span>
          )}
        </div>

        <div className="field">
          <label className="label" htmlFor="confirmation">Confirmer le mot de passe</label>
          <input
            id="confirmation"
            type={voir ? "text" : "password"}
            className="input"
            autoComplete="new-password"
            value={valeurs.confirmation}
            onChange={(e) => modifier("confirmation", e.target.value)}
            aria-invalid={Boolean(erreurChamps.confirmation)}
            required
          />
          {erreurChamps.confirmation && <span className="field-error">{erreurChamps.confirmation}</span>}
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
              Création…
            </>
          ) : (
            <>
              <UserPlus size={16} strokeWidth={2} aria-hidden="true" />
              Créer mon compte
            </>
          )}
        </button>
      </form>

      <div className="auth-links">
        <span className="muted">Vous avez déjà un compte ?</span>
        <Link href="/connexion">Se connecter</Link>
      </div>

      <p className="auth-note">
        Un compte client permet de suivre vos réparations, vos factures et vos pièces
        commandées. Vos informations restent utilisées uniquement pour le suivi de
        votre véhicule.
      </p>
    </>
  );
}
