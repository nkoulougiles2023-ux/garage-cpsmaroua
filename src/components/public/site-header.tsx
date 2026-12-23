"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Phone, ShoppingBag, X } from "lucide-react";
import { nombreArticles, useMonte, usePanier } from "@/lib/shop/cart";
import { useUI } from "@/lib/shop/ui";
import { GARAGE } from "@/lib/boutique/config";
import { CartPanel } from "@/components/public/cart-panel";

const LIENS = [
  { href: "/#prestations", label: "Prestations" },
  { href: "/#circuit", label: "Le dossier", tag: "OR → facture" },
  { href: "/boutique", label: "Boutique", tag: "Pièces" },
  { href: "/#direction", label: "La cheffe", tag: "Nazifa" },
  { href: "/#contact", label: "Contact", tag: "Maroua" },
];

export function SiteHeader() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const monte = useMonte();
  const lignes = usePanier((e) => e.lignes);
  const derniereAction = usePanier((e) => e.derniereAction);
  const ouvrirPanier = useUI((e) => e.ouvrirPanier);
  const [pulse, setPulse] = useState(false);

  const nombre = monte ? nombreArticles(lignes) : 0;

  useEffect(() => {
    if (!derniereAction) return;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 380);
    return () => clearTimeout(t);
  }, [derniereAction]);

  useEffect(() => {
    if (!menuOuvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOuvert(false);
    };
    document.addEventListener("keydown", surTouche);
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = avant;
    };
  }, [menuOuvert]);

  return (
    <>
      <div className="utility">
        <div className="wrap">
          <span className="u-hide-sm">
            {GARAGE.adresseLigne1} · {GARAGE.adresseLigne2}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <a href={GARAGE.telHref} className="num">
              <Phone size={12} strokeWidth={2} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: "0.3rem" }} />
              {GARAGE.telephonePrincipal}
            </a>
            <span aria-hidden="true" className="u-hide-sm">·</span>
            <Link href="/connexion">Espace client</Link>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="wrap">
          <Link href="/" className="wordmark" aria-label="Garages CPS Maroua — accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/cps-logo-round.webp"
              alt=""
              className="wordmark-logo"
              width={44}
              height={44}
            />
            <span className="wordmark-text">
              <span className="wordmark-name">{GARAGE.nom}</span>
              <span className="wordmark-sub">{GARAGE.raisonSociale} — Maroua</span>
            </span>
          </Link>

          <nav className="nav-desktop" aria-label="Navigation principale">
            {LIENS.map((lien) => (
              <Link key={lien.href} href={lien.href} className="nav-link">
                {lien.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <a href={GARAGE.telHref} className="btn btn-outline btn-sm btn-devis" aria-label={`Appeler le ${GARAGE.telephonePrincipal}`}>
              <Phone size={15} strokeWidth={1.9} aria-hidden="true" />
              Appeler
            </a>
            <button
              type="button"
              className="cart-btn"
              onClick={ouvrirPanier}
              aria-label={`Ouvrir le panier, ${nombre} article${nombre > 1 ? "s" : ""}`}
            >
              <ShoppingBag size={17} strokeWidth={1.75} aria-hidden="true" />
              <span className="u-hide-sm">Panier</span>
              <span className={`cart-count ${pulse ? "is-bump" : ""}`} aria-hidden="true">
                {nombre}
              </span>
            </button>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOuvert(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOuvert}
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOuvert && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu-head">
            <span className="wordmark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/cps-logo-round.webp"
                alt=""
                className="wordmark-logo"
                width={40}
                height={40}
              />
              <span className="wordmark-text">
                <span className="wordmark-name">{GARAGE.nom}</span>
              </span>
            </span>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOuvert(false)}
              aria-label="Fermer le menu"
              style={{ display: "grid" }}
            >
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Navigation mobile">
            {LIENS.map((lien) => (
              <Link
                key={lien.href}
                href={lien.href}
                onClick={() => setMenuOuvert(false)}
              >
                {lien.label}
                {lien.tag ? <span>{lien.tag}</span> : null}
              </Link>
            ))}
          </nav>
          <div style={{ marginTop: "auto", display: "grid", gap: "0.6rem", paddingTop: "1.5rem" }}>
            <a href={GARAGE.telRendezVousHref} className="btn btn-primary">
              <Phone size={16} strokeWidth={1.9} aria-hidden="true" />
              Rendez-vous : {GARAGE.telephoneRendezVous}
            </a>
            <a href={GARAGE.telHref} className="btn btn-outline">
              Atelier : {GARAGE.telephonePrincipal}
            </a>
            <a href={GARAGE.whatsappRendezVous} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
              Écrire sur WhatsApp
            </a>
            <Link href="/connexion" className="label-sm muted" style={{ textAlign: "center", paddingTop: "0.6rem" }}>
              Espace personnel de l&apos;atelier
            </Link>
          </div>
        </div>
      )}

      <CartPanel />
    </>
  );
}
