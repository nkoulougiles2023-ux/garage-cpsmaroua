"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, MapPin, ShieldCheck, ShoppingBag, Smartphone, Store } from "lucide-react";

import { creerCommande } from "@/lib/actions/boutique";
import { GARAGE, LIVRAISON_LABELS } from "@/lib/boutique/config";
import { fcfa } from "@/lib/boutique/format";
import { nombreArticles, totalPanier, useMonte, usePanier } from "@/lib/shop/cart";
import { useUI } from "@/lib/shop/ui";
import { PartArtMini } from "@/components/public/part-art";

type Livraison = "RETRAIT" | "MAROUA";
type Paiement = "ORANGE_MONEY" | "RETRAIT_ATELIER";
type Etat = "repos" | "envoi" | "erreur";

export function CheckoutForm() {
  const monte = useMonte();
  const router = useRouter();
  const lignes = usePanier((e) => e.lignes);
  const vider = usePanier((e) => e.vider);
  const fermerPanier = useUI((e) => e.fermerPanier);

  const [livraison, setLivraison] = useState<Livraison>("RETRAIT");
  const [paiement, setPaiement] = useState<Paiement>("ORANGE_MONEY");
  const [etat, setEtat] = useState<Etat>("repos");
  const [message, setMessage] = useState("");
  const [champs, setChamps] = useState<Record<string, string>>({});

  const sousTotal = useMemo(() => totalPanier(lignes), [lignes]);
  const frais = useMemo(() => {
    if (livraison === "RETRAIT") return 0;
    return sousTotal >= GARAGE.seuilLivraisonOfferte ? 0 : GARAGE.fraisLivraisonMaroua;
  }, [livraison, sousTotal]);
  const total = sousTotal + frais;
  const articles = useMemo(() => nombreArticles(lignes), [lignes]);

  useEffect(() => {
    fermerPanier();
  }, [fermerPanier]);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (lignes.length === 0) return;

    const formulaire = new FormData(evenement.currentTarget);
    const donnees = {
      nomClient: String(formulaire.get("nomClient") ?? ""),
      telephone: String(formulaire.get("telephone") ?? ""),
      email: String(formulaire.get("email") ?? ""),
      modePaiement: paiement,
      livraison,
      adresse: String(formulaire.get("adresse") ?? ""),
      ville: "Maroua",
      note: String(formulaire.get("note") ?? ""),
      lignes: lignes.map((ligne) => ({ pieceId: ligne.pieceId, quantite: ligne.quantite })),
    };

    setEtat("envoi");
    setMessage("");
    setChamps({});

    try {
      const resultat = await creerCommande(donnees);
      if (!resultat.ok) {
        setEtat("erreur");
        setMessage(resultat.message);
        setChamps(resultat.champs ?? {});
        return;
      }

      vider();
      if (resultat.mode === "webpay" && resultat.url) {
        window.location.assign(resultat.url);
        return;
      }
      router.push(`/boutique/commande/${resultat.numero}?paiement=${resultat.mode}`);
    } catch {
      setEtat("erreur");
      setMessage("Commande impossible pour le moment. Appelez l'atelier au 694 44 49 35.");
    }
  }

  if (!monte) {
    return (
      <div className="checkout-grid" aria-busy="true">
        <div className="notice">Chargement de votre panier…</div>
      </div>
    );
  }

  if (lignes.length === 0) {
    return (
      <div className="empty-state" style={{ marginBlock: "2rem" }}>
        <ShoppingBag size={30} strokeWidth={1.5} aria-hidden="true" />
        <p style={{ fontWeight: 600, color: "var(--ink)", fontSize: "1.05rem" }}>
          Votre panier est vide.
        </p>
        <p>Les pièces disponibles à la vente sont au magasin de l&apos;atelier.</p>
        <Link href="/boutique" className="btn btn-primary btn-sm">
          Voir la boutique
        </Link>
      </div>
    );
  }

  return (
    <form className="checkout-grid" onSubmit={envoyer} noValidate>
      <div className="checkout-form">
        <div className="checkout-bloc">
          <h2 className="h3">Vos coordonnées</h2>
          <div className="checkout-fields">
            <div className="field">
              <label className="label" htmlFor="nomClient">Nom complet</label>
              <input id="nomClient" name="nomClient" className="input" autoComplete="name" required aria-invalid={Boolean(champs.nomClient)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="telephone">Téléphone</label>
              <input id="telephone" name="telephone" className="input" inputMode="tel" autoComplete="tel" placeholder="6 94 44 49 35" required aria-invalid={Boolean(champs.telephone)} />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label className="label" htmlFor="email">E-mail (facultatif)</label>
              <input id="email" name="email" className="input" type="email" autoComplete="email" aria-invalid={Boolean(champs.email)} />
            </div>
          </div>
        </div>

        <div className="checkout-bloc">
          <h2 className="h3">Retrait ou livraison</h2>
          <div className="choix-grid">
            <label className={`choix ${livraison === "RETRAIT" ? "is-active" : ""}`}>
              <input type="radio" name="livraison" value="RETRAIT" checked={livraison === "RETRAIT"} onChange={() => setLivraison("RETRAIT")} />
              <Store size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>
                <b>{LIVRAISON_LABELS.RETRAIT}</b>
                <small>Magasin face au Stade Municipal · gratuit</small>
              </span>
            </label>
            <label className={`choix ${livraison === "MAROUA" ? "is-active" : ""}`}>
              <input type="radio" name="livraison" value="MAROUA" checked={livraison === "MAROUA"} onChange={() => setLivraison("MAROUA")} />
              <MapPin size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>
                <b>{LIVRAISON_LABELS.MAROUA}</b>
                <small>
                  {sousTotal >= GARAGE.seuilLivraisonOfferte
                    ? "Offerte sur cette commande"
                    : `${fcfa(GARAGE.fraisLivraisonMaroua)} · offerte dès ${fcfa(GARAGE.seuilLivraisonOfferte)}`}
                </small>
              </span>
            </label>
          </div>

          {livraison === "MAROUA" && (
            <div className="field" style={{ marginTop: "0.9rem" }}>
              <label className="label" htmlFor="adresse">Quartier / lieu de livraison</label>
              <input id="adresse" name="adresse" className="input" placeholder="Ex. Domayo, près du marché" required aria-invalid={Boolean(champs.adresse)} />
              {champs.adresse && <span className="field-error">{champs.adresse}</span>}
            </div>
          )}
        </div>

        <div className="checkout-bloc">
          <h2 className="h3">Paiement</h2>
          <div className="choix-grid">
            <label className={`choix ${paiement === "ORANGE_MONEY" ? "is-active" : ""}`}>
              <input type="radio" name="paiement" value="ORANGE_MONEY" checked={paiement === "ORANGE_MONEY"} onChange={() => setPaiement("ORANGE_MONEY")} />
              <Smartphone size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>
                <b>Orange Money</b>
                <small>En ligne ou par {GARAGE.orangeMoneyUssd}</small>
              </span>
            </label>
            <label className={`choix ${paiement === "RETRAIT_ATELIER" ? "is-active" : ""}`}>
              <input type="radio" name="paiement" value="RETRAIT_ATELIER" checked={paiement === "RETRAIT_ATELIER"} onChange={() => setPaiement("RETRAIT_ATELIER")} />
              <Store size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>
                <b>Régler à l&apos;atelier</b>
                <small>Espèces au retrait des pièces</small>
              </span>
            </label>
          </div>

          {paiement === "ORANGE_MONEY" && (
            <div className="notice" style={{ marginTop: "0.9rem" }}>
              <b>Orange Money.</b> Si le paiement en ligne est disponible, vous êtes redirigé
              vers la page Orange. Sinon, payez par {GARAGE.orangeMoneyUssd} au{" "}
              {GARAGE.orangeMoneyNumero} en indiquant la référence de commande, puis
              confirmez-la sur la page de suivi.
            </div>
          )}

          <div className="field" style={{ marginTop: "0.9rem" }}>
            <label className="label" htmlFor="note">Note pour l&apos;atelier (facultatif)</label>
            <textarea id="note" name="note" className="textarea" rows={2} placeholder="Précision sur le véhicule, l'heure de retrait…" />
          </div>
        </div>

        {etat === "erreur" && (
          <div className="notice is-error" role="alert">
            {message}
          </div>
        )}
      </div>

      <aside className="checkout-aside">
        <div className="ticket">
          <div className="ticket-head">
            <div>
              <p className="label-sm muted" style={{ letterSpacing: "0.12em" }}>Votre commande</p>
              <p className="h3" style={{ marginTop: "0.3rem" }}>
                {articles} article{articles > 1 ? "s" : ""}
              </p>
            </div>
            <span className="stamp-mark">Boutique CPS</span>
          </div>

          <div className="ticket-body">
            {lignes.map((ligne) => (
              <div className="ticket-line" key={ligne.pieceId}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0 }}>
                  <span className="cart-line-fig" style={{ width: "2rem", flex: "none" }} aria-hidden="true">
                    <PartArtMini categorie={ligne.categorie} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "15rem" }}>{ligne.designation}</span>
                    <span className="cart-line-meta num">× {ligne.quantite} · {fcfa(ligne.prixUnitaire)}</span>
                  </span>
                </span>
                <span className="num" style={{ whiteSpace: "nowrap", fontWeight: 600 }}>{fcfa(ligne.prixUnitaire * ligne.quantite)}</span>
              </div>
            ))}
            <div className="ticket-line" style={{ borderTop: "1px dashed var(--rule-strong)", marginTop: "0.4rem", paddingTop: "0.5rem" }}>
              <span className="label-sm muted">Sous-total</span>
              <span className="num">{fcfa(sousTotal)}</span>
            </div>
            <div className="ticket-line">
              <span className="label-sm muted">{LIVRAISON_LABELS[livraison]}</span>
              <span className="num">{frais === 0 ? "Offert" : fcfa(frais)}</span>
            </div>
          </div>

          <div className="ticket-total">
            <span className="label">Total à payer</span>
            <span className="total-value num">{fcfa(total)}</span>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={etat === "envoi"} style={{ width: "100%" }}>
          {etat === "envoi" ? (
            <>
              <Loader2 size={16} strokeWidth={2} className="spin" aria-hidden="true" />
              Enregistrement…
            </>
          ) : (
            <>
              Confirmer la commande
              <ArrowRight size={16} strokeWidth={2.1} aria-hidden="true" />
            </>
          )}
        </button>

        <ul className="checkout-gages" aria-label="Garanties">
          <li><ShieldCheck size={15} strokeWidth={1.9} aria-hidden="true" /> Stock vérifié à la commande</li>
          <li><CheckCircle2 size={15} strokeWidth={1.9} aria-hidden="true" /> Référence de suivi immédiate</li>
          <li><Store size={15} strokeWidth={1.9} aria-hidden="true" /> Retrait face au Stade Municipal</li>
        </ul>

        <p className="label-sm muted" style={{ letterSpacing: "0.03em", textTransform: "none", lineHeight: 1.5 }}>
          En confirmant, votre commande est réservée puis transmise à l&apos;atelier.
          Aucun prélèvement sans votre validation Orange Money.
        </p>

        <Link href="/boutique" className="link label-sm" style={{ letterSpacing: "0.06em" }}>
          Continuer le catalogue
        </Link>
      </aside>
    </form>
  );
}
