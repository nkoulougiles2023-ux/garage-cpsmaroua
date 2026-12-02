import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { GlassDock } from "@/components/public/glass-dock";
import { GlassSheen } from "@/components/public/glass-sheen";
import "./public.css";
import "./auth.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://garage-cpsmaroua.vercel.app"),
  title: {
    default: "Garages CPS Maroua — Réparation auto, poids lourds et pièces détachées",
    template: "%s · Garages CPS Maroua",
  },
  description:
    "Garages CPS Maroua (Centre Polytechnique du Sahel) : tôlerie, soudure, électricité auto, poids lourds et légers, formation professionnelle, auto-école et vente de véhicules d'occasion. Pièces détachées en stock, paiement Orange Money, retrait à l'atelier ou livraison à Maroua.",
  keywords: [
    "garage Maroua",
    "réparation automobile Maroua",
    "poids lourds Cameroun",
    "tôlerie soudure Maroua",
    "pièces détachées Maroua",
    "Orange Money",
    "CPS Maroua",
    "Centre Polytechnique du Sahel",
  ],
  openGraph: {
    type: "website",
    locale: "fr_CM",
    siteName: "Garages CPS Maroua",
    title: "Garages CPS Maroua — On ne répare pas à l'aveugle",
    description:
      "Chaque véhicule repart avec son dossier : ordre de réparation signé, pièces tracées, facture détaillée. Pièces en stock, paiement Orange Money.",
    images: [{ url: "/og-cps.jpg", width: 1200, height: 630, alt: "Garages CPS Maroua — Centre Polytechnique du Sahel" }],
  },
  robots: { index: true, follow: true },
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${barlow.variable} ${barlowCondensed.variable} public-root`}>
      <a href="#contenu" className="skip-link">
        Aller au contenu principal
      </a>
      <noscript>
        <style>{`.public-root .reveal[data-shown="false"]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <GlassSheen />
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
      <GlassDock />
    </div>
  );
}
