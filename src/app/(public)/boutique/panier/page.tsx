import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { CheckoutForm } from "@/components/public/checkout-form";

export const metadata: Metadata = {
  title: "Votre commande",
  description:
    "Récapitulatif de votre commande de pièces détachées — Garages CPS Maroua. Retrait à l'atelier ou livraison à Maroua, paiement Orange Money.",
  robots: { index: false, follow: false },
};

export default function PagePanier() {
  return (
    <div className="section-tight">
      <div className="wrap">
        <Link
          href="/boutique"
          className="label-sm muted"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", letterSpacing: "0.08em", textDecoration: "none" }}
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Retour à la boutique
        </Link>
        <h1 className="display" style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)", marginTop: "0.8rem" }}>
          Votre commande
        </h1>
        <p className="hero-lede" style={{ marginTop: "0.6rem" }}>
          Vérifiez les quantités, choisissez le retrait ou la livraison, puis réglez par
          Orange Money ou à l&apos;atelier.
        </p>

        <div style={{ marginTop: "2rem" }}>
          <CheckoutForm />
        </div>
      </div>
    </div>
  );
}
