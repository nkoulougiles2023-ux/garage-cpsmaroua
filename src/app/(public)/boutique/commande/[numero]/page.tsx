import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { OrderPaymentPanel } from "@/components/public/order-payment-panel";
import { PartArtMini } from "@/components/public/part-art";
import { getCommandeParNumero } from "@/lib/boutique/queries";
import { GARAGE, LIVRAISON_LABELS, STATUT_LABELS } from "@/lib/boutique/config";
import { fcfa } from "@/lib/boutique/format";

export const dynamic = "force-dynamic";

type Params = { numero: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { numero } = await params;
  return {
    title: `Commande ${numero}`,
    description:
      "Suivi de votre commande de pièces détachées aux Garages CPS Maroua — paiement Orange Money, retrait ou livraison à Maroua.",
    robots: { index: false, follow: false },
  };
}

function dateFr(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Douala",
  }).format(date);
}

export default async function PageCommande({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ paiement?: string }>;
}) {
  const { numero } = await params;
  const { paiement } = await searchParams;
  const commande = await getCommandeParNumero(numero.trim().toUpperCase());

  if (!commande) notFound();

  const estPayee = commande.statut === "PAYEE";
  const estAnnulee = commande.statut === "ANNULEE";
  const classeStatut = estPayee
    ? "is-paid"
    : estAnnulee || commande.statut === "PAIEMENT_EN_VERIFICATION"
      ? "is-pending"
      : "is-neutral";

  return (
    <div className="section-tight" style={{ paddingBottom: "4rem" }}>
      <div className="wrap">
        <Link
          href="/boutique"
          className="label-sm muted"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", letterSpacing: "0.08em", textDecoration: "none" }}
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Boutique
        </Link>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "1rem",
            marginTop: "0.8rem",
            paddingBottom: "1.2rem",
            borderBottom: "2px solid var(--ink)",
          }}
        >
          <div>
            <h1 className="display" style={{ fontSize: "clamp(2.3rem, 5vw, 3.8rem)" }}>
              Commande <span className="num">{commande.numero}</span>
            </h1>
            <p className="label-sm muted" style={{ marginTop: "0.7rem", letterSpacing: "0.06em" }}>
              Enregistrée le {dateFr(commande.createdAt)}
            </p>
          </div>
          <span className={`status-stamp ${classeStatut}`}>
            {STATUT_LABELS[commande.statut] ?? commande.statut}
          </span>
        </div>

        <div className="order-layout">
          <div>
            <article className="ticket" aria-label="Récapitulatif de la commande">
              <div className="ticket-head">
                <div>
                  <p className="label-sm muted" style={{ letterSpacing: "0.12em" }}>Garages CPS Maroua</p>
                  <p className="h3" style={{ marginTop: "0.3rem" }}>Récapitulatif</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p className="label-sm muted" style={{ letterSpacing: "0.1em" }}>Référence</p>
                  <p className="num" style={{ fontWeight: 600, fontSize: "0.85rem" }}>{commande.numero}</p>
                </div>
              </div>

              <div className="ticket-body">
                {commande.lignes.map((ligne) => (
                  <div className="ticket-line" key={ligne.id}>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0 }}>
                      <span className="cart-line-fig" style={{ width: "2rem", flex: "none" }} aria-hidden="true">
                        <PartArtMini categorie={ligne.categorie} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: "block", fontWeight: 500 }}>{ligne.designation}</span>
                        <span className="cart-line-meta num">
                          {ligne.categorie ?? "Pièce"} · × {ligne.quantite} · {fcfa(ligne.prixUnitaire)}
                        </span>
                      </span>
                    </span>
                    <span className="num" style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                      {fcfa(ligne.prixUnitaire * ligne.quantite)}
                    </span>
                  </div>
                ))}

                <div className="ticket-line" style={{ marginTop: "0.4rem", paddingTop: "0.5rem", borderTop: "1px dashed var(--rule-strong)" }}>
                  <span className="label-sm muted">Sous-total</span>
                  <span className="num">{fcfa(commande.sousTotal)}</span>
                </div>
                <div className="ticket-line">
                  <span className="label-sm muted">{LIVRAISON_LABELS[commande.livraison] ?? commande.livraison}</span>
                  <span className="num">{commande.fraisLivraison === 0 ? "Offert" : fcfa(commande.fraisLivraison)}</span>
                </div>
              </div>

              <div className="ticket-total">
                <span className="label">Total</span>
                <span className="total-value num">{fcfa(commande.total)}</span>
              </div>
            </article>

            <div className="order-infos">
              <div>
                <span className="label-sm muted">Client</span>
                <p style={{ fontWeight: 500 }}>{commande.nomClient}</p>
                <p className="num label-sm" style={{ letterSpacing: "0.05em" }}>{commande.telephone}</p>
                {commande.email && <p className="label-sm muted" style={{ letterSpacing: "0.03em" }}>{commande.email}</p>}
              </div>
              <div>
                <span className="label-sm muted">Mode</span>
                <p style={{ fontWeight: 500 }}>
                  {commande.modePaiement === "ORANGE_MONEY" ? "Orange Money" : "Règlement à l'atelier"}
                </p>
                <p className="label-sm muted" style={{ letterSpacing: "0.03em" }}>
                  {LIVRAISON_LABELS[commande.livraison] ?? commande.livraison}
                </p>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <span className="label-sm muted">
                  {commande.livraison === "MAROUA" ? "Adresse de livraison" : "Lieu de retrait"}
                </span>
                <p style={{ fontWeight: 500 }}>
                  {commande.livraison === "MAROUA"
                    ? `${commande.adresse ?? ""}${commande.ville ? `, ${commande.ville}` : ""}`
                    : `${GARAGE.adresseLigne1}, ${GARAGE.adresseLigne2}`}
                </p>
              </div>
              {commande.note && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="label-sm muted">Note transmise</span>
                  <p className="label-sm" style={{ letterSpacing: "0.02em", textTransform: "none" }}>{commande.note}</p>
                </div>
              )}
              {commande.motifAnnulation && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="label-sm muted">Motif d&apos;annulation</span>
                  <p className="label-sm" style={{ letterSpacing: "0.02em", textTransform: "none" }}>{commande.motifAnnulation}</p>
                </div>
              )}
            </div>
          </div>

          <OrderPaymentPanel
            numero={commande.numero}
            statutInitial={commande.statut}
            total={commande.total}
            modePaiement={commande.modePaiement}
            livraison={commande.livraison}
            urlPaiement={commande.urlPaiement ?? null}
            referenceOrange={commande.referenceOrange ?? null}
            referenceDeclaree={commande.referenceDeclaree ?? null}
            retour={paiement ?? null}
          />
        </div>
      </div>
    </div>
  );
}
