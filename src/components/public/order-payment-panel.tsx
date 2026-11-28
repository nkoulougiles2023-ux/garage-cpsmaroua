"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Phone, RefreshCw, Store, Truck } from "lucide-react";

import { declarerPaiementOrange, suivreCommande } from "@/lib/actions/boutique";
import { GARAGE } from "@/lib/boutique/config";
import { fcfa } from "@/lib/boutique/format";

type Props = {
  numero: string;
  statutInitial: string;
  total: number;
  modePaiement: string;
  livraison: string;
  urlPaiement: string | null;
  referenceOrange: string | null;
  referenceDeclaree: string | null;
  retour: string | null;
};

const STATUTS_FINAUX = ["PAYEE", "ANNULEE"];

export function OrderPaymentPanel({
  numero,
  statutInitial,
  total,
  modePaiement,
  livraison,
  urlPaiement,
  referenceOrange,
  referenceDeclaree,
  retour,
}: Props) {
  const [statut, setStatut] = useState(statutInitial);
  const [refDeclaree, setRefDeclaree] = useState(referenceDeclaree);
  const [reference, setReference] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "erreur"; texte: string } | null>(null);
  const [verification, setVerification] = useState(false);

  const payee = statut === "PAYEE";
  const annulee = statut === "ANNULEE";
  const webpay = modePaiement === "ORANGE_MONEY" && Boolean(urlPaiement) && !payee;

  // Suivi automatique : interroge Orange (si paiement en ligne) puis la base.
  useEffect(() => {
    if (STATUTS_FINAUX.includes(statut)) return;

    let actif = true;
    let essais = 0;

    const verifier = async () => {
      essais += 1;
      if (essais > 40) return;
      try {
        const resultat = await suivreCommande(numero);
        if (!actif || !resultat.ok) return;
        setStatut(resultat.statut);
        if (resultat.referenceDeclaree) setRefDeclaree(resultat.referenceDeclaree);
      } catch {
        /* réseau instable : nouvelle tentative plus tard */
      }
    };

    void verifier();
    const minuteur = setInterval(verifier, 8000);
    return () => {
      actif = false;
      clearInterval(minuteur);
    };
  }, [numero, statut]);

  async function envoyerReference(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setEnvoi(true);
    setMessage(null);
    try {
      const resultat = await declarerPaiementOrange({ numero, reference });
      if (resultat.ok) {
        setMessage({ type: "ok", texte: resultat.message });
        setRefDeclaree(reference);
        setStatut("PAIEMENT_EN_VERIFICATION");
        setReference("");
      } else {
        setMessage({ type: "erreur", texte: resultat.message });
      }
    } catch {
      setMessage({ type: "erreur", texte: "Enregistrement impossible. Appelez l'atelier." });
    } finally {
      setEnvoi(false);
    }
  }

  async function reverifier() {
    setVerification(true);
    setMessage(null);
    try {
      const resultat = await suivreCommande(numero);
      if (resultat.ok) {
        setStatut(resultat.statut);
        setMessage({
          type: "ok",
          texte:
            resultat.statut === "PAYEE"
              ? "Paiement confirmé, commande validée."
              : `Statut actuel : ${resultat.libelle}.`,
        });
      } else {
        setMessage({ type: "erreur", texte: resultat.message });
      }
    } catch {
      setMessage({ type: "erreur", texte: "Vérification impossible, réessayez." });
    } finally {
      setVerification(false);
    }
  }

  if (payee) {
    return (
      <div className="order-aside">
        <div className="pay-box">
          <div className="pay-box-head" style={{ background: "var(--ok)", color: "#f3f7f1" }}>
            <span className="om-word">Paiement confirmé</span>
            <CheckCircle2 size={18} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div style={{ padding: "1rem" }}>
            <p style={{ fontWeight: 600 }}>Commande {numero} validée.</p>
            <p className="label-sm muted" style={{ marginTop: "0.5rem", letterSpacing: "0.03em", textTransform: "none", lineHeight: 1.5 }}>
              Les pièces sont réservées et sorties du stock. L&apos;atelier vous appelle au
              numéro indiqué pour caler le {livraison === "MAROUA" ? "créneau de livraison" : "retrait au magasin"}.
            </p>
            <div style={{ display: "grid", gap: "0.6rem", marginTop: "1rem" }}>
              <a href={GARAGE.telHref} className="btn btn-primary btn-sm">
                <Phone size={15} strokeWidth={2} aria-hidden="true" />
                Appeler l&apos;atelier
              </a>
              <Link href="/boutique" className="btn btn-outline btn-sm">
                Continuer le catalogue
              </Link>
            </div>
          </div>
        </div>
        <div className="notice">
          <b>Retrait :</b> {GARAGE.adresseLigne1}, {GARAGE.adresseLigne2}. Présentez la
          référence <span className="mono-ref">{numero}</span> au magasin.
        </div>
      </div>
    );
  }

  if (annulee) {
    return (
      <div className="order-aside">
        <div className="notice is-error">
          Cette commande a été annulée. Pour la relancer,{" "}
          <Link href="/boutique" className="link">retournez au catalogue</Link> ou appelez
          l&apos;atelier au {GARAGE.telephonePrincipal}.
        </div>
      </div>
    );
  }

  return (
    <div className="order-aside">
      {retour === "retour" && !payee && (
        <div className="notice">
          <b>Retour de la page Orange Money.</b> La confirmation peut prendre quelques
          secondes. Cette page se met à jour automatiquement.
        </div>
      )}
      {retour === "annule" && !payee && (
        <div className="notice is-error">
          Le paiement Orange Money a été interrompu. Vous pouvez recommencer ci-dessous.
        </div>
      )}

      <div className="pay-box">
        <div className="pay-box-head">
          <span className="om-word">Orange Money</span>
          <span className="label-sm" style={{ letterSpacing: "0.1em" }}>{fcfa(total)}</span>
        </div>

        {modePaiement === "RETRAIT_ATELIER" ? (
          <div style={{ padding: "1rem" }}>
            <p style={{ fontWeight: 600 }}>Règlement à l&apos;atelier</p>
            <p className="label-sm muted" style={{ marginTop: "0.5rem", letterSpacing: "0.03em", textTransform: "none", lineHeight: 1.5 }}>
              Cette commande est enregistrée. Les pièces sont mises de côté pour le
              retrait ; le règlement en espèces se fait au magasin.
            </p>
          </div>
        ) : webpay ? (
          <div style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
            <p style={{ fontWeight: 600 }}>Paiement en ligne Orange Money</p>
            <p className="label-sm muted" style={{ letterSpacing: "0.03em", textTransform: "none", lineHeight: 1.5 }}>
              Vous allez être redirigé vers la page sécurisée Orange Money pour
              confirmer le paiement de <b>{fcfa(total)}</b>.
            </p>
            <a href={urlPaiement ?? "#"} className="btn btn-primary" style={{ background: "var(--om)", borderColor: "var(--ink)", color: "#1a1206" }}>
              Payer avec Orange Money
            </a>
            <button type="button" className="btn btn-outline btn-sm" onClick={reverifier} disabled={verification}>
              {verification ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />}
              Vérifier mon paiement
            </button>
            <p className="label-sm muted" style={{ letterSpacing: "0.03em", textTransform: "none" }}>
              Si la page Orange ne s&apos;ouvre pas, vérifiez votre connexion puis réessayez.
              La commande reste réservée.
            </p>
          </div>
        ) : (
          <div>
            <ol className="pay-steps">
              <li>
                Composez <b>{GARAGE.orangeMoneyUssd}</b> sur votre téléphone et choisissez
                <b> Transfert d&apos;argent</b> (ou paiement marchand).
              </li>
              <li>
                Envoyez <b>{fcfa(total)}</b> au <b>{GARAGE.orangeMoneyNumero}</b>.
              </li>
              <li>
                Indiquez la référence <span className="mono-ref">{numero}</span> dans le
                motif si le menu le permet.
              </li>
              <li>
                Relevez la référence de transaction reçue par SMS, puis saisissez-la
                ci-dessous. L&apos;atelier vérifie et prépare la commande.
              </li>
            </ol>

            <form onSubmit={envoyerReference} style={{ padding: "0 1rem 1rem", display: "grid", gap: "0.6rem" }}>
              <div className="field">
                <label className="label" htmlFor="reference">
                  Référence de transaction Orange Money
                </label>
                <input
                  id="reference"
                  className="input num"
                  value={reference}
                  onChange={(evenement) => setReference(evenement.target.value)}
                  placeholder="Ex. MP250709.1341.A00073"
                  autoComplete="off"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={envoi}>
                {envoi ? "Enregistrement…" : "Confirmer ma référence"}
              </button>
              <p className="label-sm muted" style={{ letterSpacing: "0.03em", textTransform: "none" }}>
                Aucun débit n&apos;est automatique : l&apos;atelier rapproche la référence
                du relevé Orange Money.
              </p>
            </form>
          </div>
        )}
      </div>

      {refDeclaree && !payee && (
        <div className="notice is-ok">
          Référence déclarée : <span className="mono-ref">{refDeclaree}</span>
          <br />
          L&apos;atelier vérifie la transaction Orange Money. Vous pouvez appeler le{" "}
          {GARAGE.telephonePrincipal} pour accélérer la validation.
        </div>
      )}

      {message && (
        <div className={`notice ${message.type === "ok" ? "is-ok" : "is-error"}`} role="status" aria-live="polite">
          {message.texte}
        </div>
      )}

      <div className="notice">
        <b>Statut :</b>{" "}
        {STATUTS_FINAUX.includes(statut)
          ? statut === "PAYEE" ? "payée" : "annulée"
          : statut === "PAIEMENT_EN_VERIFICATION"
            ? "paiement en vérification par l'atelier"
            : "en attente de paiement"}
        . Cette page se met à jour automatiquement ; conservez son adresse.
      </div>

      <div className="checkout-gages">
        {livraison === "MAROUA" ? (
          <span><Truck size={15} strokeWidth={1.9} aria-hidden="true" /> Livraison à Maroua</span>
        ) : (
          <span><Store size={15} strokeWidth={1.9} aria-hidden="true" /> Retrait à l&apos;atelier</span>
        )}
        <span><Phone size={15} strokeWidth={1.9} aria-hidden="true" /> {GARAGE.telephonePrincipal}</span>
      </div>
    </div>
  );
}
