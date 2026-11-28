"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { creerDemandeDevis } from "@/lib/actions/boutique";
import { SERVICES_ATELIER } from "@/lib/boutique/config";

type Etat = "repos" | "envoi" | "succes" | "erreur";

export function QuoteForm({
  variante = "hero",
  id,
}: {
  variante?: "hero" | "complet";
  id?: string;
}) {
  const [etat, setEtat] = useState<Etat>("repos");
  const [message, setMessage] = useState("");
  const [champs, setChamps] = useState<Record<string, string>>({});
  const formulaireRef = useRef<HTMLFormElement>(null);
  const focusRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (etat === "erreur" && focusRef.current) focusRef.current.focus();
  }, [etat]);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const formulaire = new FormData(evenement.currentTarget);
    const donnees = {
      nom: String(formulaire.get("nom") ?? ""),
      telephone: String(formulaire.get("telephone") ?? ""),
      email: String(formulaire.get("email") ?? ""),
      service: String(formulaire.get("service") ?? ""),
      vehicule: String(formulaire.get("vehicule") ?? ""),
      message: String(formulaire.get("message") ?? ""),
      siteWeb: String(formulaire.get("siteWeb") ?? ""),
    };

    setEtat("envoi");
    setChamps({});
    setMessage("");

    try {
      const resultat = await creerDemandeDevis(donnees);
      if (resultat.ok) {
        setEtat("succes");
        setMessage(resultat.message);
        formulaireRef.current?.reset();
      } else {
        setEtat("erreur");
        setMessage(resultat.message);
        setChamps(resultat.champs ?? {});
      }
    } catch {
      setEtat("erreur");
      setMessage("Envoi impossible. Appelez l'atelier au 694 44 49 35.");
    }
  }

  if (etat === "succes") {
    return (
      <div className={`quote-mini ${variante === "complet" ? "quote-complet" : ""}`} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
        <CheckCircle2 size={20} strokeWidth={2} aria-hidden="true" style={{ flex: "none", marginTop: "0.1rem", color: "var(--ok)" }} />
        <div>
          <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>Demande enregistrée.</p>
          <p className="label-sm muted" style={{ letterSpacing: "0.03em", textTransform: "none", marginTop: "0.2rem" }}>
            {message} Pour une urgence, appelez le 694 44 49 35.
          </p>
        </div>
      </div>
    );
  }

  if (variante === "hero") {
    return (
      <form
        ref={formulaireRef}
        className="quote-mini"
        onSubmit={envoyer}
        aria-label="Demande de devis rapide"
        noValidate
      >
        <div className="field field-nom">
          <label className="label-sm" htmlFor={`${id ?? "devis"}-nom`}>
            Nom
          </label>
          <input
            ref={focusRef}
            id={`${id ?? "devis"}-nom`}
            name="nom"
            className="input"
            placeholder="Votre nom"
            autoComplete="name"
            required
            aria-invalid={Boolean(champs.nom)}
          />
        </div>
        <div className="field field-tel">
          <label className="label-sm" htmlFor={`${id ?? "devis"}-tel`}>
            Téléphone
          </label>
          <input
            id={`${id ?? "devis"}-tel`}
            name="telephone"
            className="input"
            placeholder="6 94 44 49 35"
            inputMode="tel"
            autoComplete="tel"
            required
            aria-invalid={Boolean(champs.telephone)}
          />
        </div>
        <div className="field field-service">
          <label className="label-sm" htmlFor={`${id ?? "devis"}-service`}>
            Prestation
          </label>
          <select id={`${id ?? "devis"}-service`} name="service" className="select" defaultValue="">
            <option value="">Je ne sais pas encore</option>
            {SERVICES_ATELIER.map((service) => (
              <option key={service.slug} value={service.nom}>
                {service.nom}
              </option>
            ))}
          </select>
        </div>
        <div className="submit-wrap">
          <button type="submit" className="btn btn-primary" disabled={etat === "envoi"}>
            {etat === "envoi" ? "Envoi…" : "Demander un devis"}
            {etat !== "envoi" && <ArrowRight size={16} strokeWidth={2.1} aria-hidden="true" />}
          </button>
        </div>

        <input
          type="text"
          name="siteWeb"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
        />

        <div className="quote-note" style={{ gridColumn: "1 / -1" }} role="status" aria-live="polite">
          {etat === "erreur" ? (
            <span style={{ color: "var(--stamp)", fontWeight: 500 }}>{message}</span>
          ) : (
            <>L&apos;atelier vous rappelle pour établir le devis. Devis sans engagement.</>
          )}
        </div>
      </form>
    );
  }

  return (
    <form ref={formulaireRef} onSubmit={envoyer} className="quote-complet" aria-label="Demande de devis détaillée" noValidate>
      <div className="quote-complet-grid">
        <div className="field">
          <label className="label" htmlFor="devis-nom">Nom</label>
          <input ref={focusRef} id="devis-nom" name="nom" className="input" autoComplete="name" required aria-invalid={Boolean(champs.nom)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="devis-tel">Téléphone</label>
          <input id="devis-tel" name="telephone" className="input" inputMode="tel" autoComplete="tel" placeholder="6 94 44 49 35" required aria-invalid={Boolean(champs.telephone)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="devis-email">E-mail (facultatif)</label>
          <input id="devis-email" name="email" className="input" type="email" autoComplete="email" aria-invalid={Boolean(champs.email)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="devis-vehicule">Véhicule</label>
          <input id="devis-vehicule" name="vehicule" className="input" placeholder="Toyota Hilux 2015" />
        </div>
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          <label className="label" htmlFor="devis-service">Prestation</label>
          <select id="devis-service" name="service" className="select" defaultValue="">
            <option value="">Je ne sais pas encore</option>
            {SERVICES_ATELIER.map((service) => (
              <option key={service.slug} value={service.nom}>{service.nom}</option>
            ))}
          </select>
        </div>
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          <label className="label" htmlFor="devis-message">Décrivez le problème</label>
          <textarea id="devis-message" name="message" className="textarea" rows={3} />
        </div>
      </div>
      <input type="text" name="siteWeb" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", opacity: 0 }} />
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <button type="submit" className="btn btn-primary" disabled={etat === "envoi"}>
          {etat === "envoi" ? "Envoi…" : "Envoyer la demande"}
        </button>
        <span className="label-sm muted" role="status" aria-live="polite" style={{ color: etat === "erreur" ? "var(--stamp)" : undefined }}>
          {etat === "erreur" ? message : "Réponse par téléphone ou WhatsApp."}
        </span>
      </div>
    </form>
  );
}
