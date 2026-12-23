import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Phone, Wrench } from "lucide-react";

import { QuoteForm } from "@/components/public/quote-form";
import { JobCard } from "@/components/public/job-card";
import { Blueprint } from "@/components/public/blueprint";
import { BrandsStrip } from "@/components/public/brands-strip";
import { ServiceRegister } from "@/components/public/service-register";
import { ProductCard } from "@/components/public/product-card";
import { Reveal } from "@/components/public/reveal";
import { DirectionFilm } from "@/components/public/direction-film";
import {
  CIRCUIT_DOCUMENTAIRE,
  GARAGE,
  PILIERS_ENSEIGNE,
} from "@/lib/boutique/config";
import { getCataloguePublic, selectionVitrine } from "@/lib/boutique/queries";
import { fcfaNombre } from "@/lib/boutique/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Garages CPS Maroua — On ne répare pas à l'aveugle",
  description:
    "Tôlerie, soudure, électricité auto, poids lourds et légers à Maroua. Chaque véhicule repart avec son dossier : réception signée, pièces tracées, facture détaillée. Pièces en stock, paiement Orange Money. Accueil par Mme Nazifa Saidou, cheffe du garage.",
  alternates: { canonical: "/" },
};

const DONNEES_STRUCTUREES = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: "Garages CPS Maroua",
  legalName: "Centre Polytechnique du Sahel (Sarl)",
  image: "/cps-logo-round.png",
  url: "/",
  telephone: GARAGE.telephonePrincipal,
  email: GARAGE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Face Stade Municipal, BP 313",
    addressLocality: "Maroua",
    addressCountry: "CM",
  },
  areaServed: "Maroua, Extrême-Nord, Cameroun",
  brand: ["Toyota", "Isuzu", "Nissan", "Ford", "Hyundai", "Suzuki", "Renault Trucks", "Mitsubishi"],
  employee: {
    "@type": "Person",
    name: GARAGE.rendezVousNom,
    jobTitle: GARAGE.rendezVousRole,
    image: "/media/nazifa-saidou-portrait.webp",
  },
  makesOffer: [
    "Tôlerie et carrosserie",
    "Soudure",
    "Électricité automobile",
    "Réparation poids lourds",
    "Réparation poids légers",
    "Mécanique générale et diagnostic",
    "Formation professionnelle",
  ].map((service) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: service } })),
  paymentAccepted: "Espèces, Orange Money, virement",
  currenciesAccepted: "XAF",
};

export default async function Accueil() {
  const { pieces, source } = await getCataloguePublic();
  const vitrine = selectionVitrine(pieces, 8);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(DONNEES_STRUCTUREES) }}
      />

      {/* ============================== HÉROS ============================== */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 className="display hero-title">
              On ne répare pas <mark>à l&apos;aveugle.</mark>
            </h1>
            <p className="hero-lede">
              Tôlerie, soudure, électricité, poids lourds et légers : ici chaque véhicule
              repart avec son dossier — <strong>réception signée, pièces tracées, facture
              détaillée</strong>.
            </p>

            <div id="devis">
              <QuoteForm id="devis-hero" />
            </div>

            <div className="hero-links">
              <Link href="/boutique" className="hero-secondary">
                Pièces en stock
                <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
              </Link>
              <a href={GARAGE.telRendezVousHref} className="hero-secondary" style={{ borderBottomColor: "var(--stamp)" }}>
                Rendez-vous : {GARAGE.telephoneRendezVous}
                <Phone size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>

            <a href="#direction" className="hero-host">
              <Image
                src={GARAGE.cheffeMedaillon}
                alt=""
                width={52}
                height={52}
                className="hero-host__avatar"
                sizes="52px"
              />
              <span className="hero-host__text">
                <span className="label-sm hero-host__kicker">À l&apos;accueil du garage</span>
                <span className="hero-host__name">
                  Mme {GARAGE.rendezVousNom}
                  <span className="hero-host__role"> — {GARAGE.rendezVousRole}</span>
                </span>
              </span>
              <span className="hero-host__link">
                La rencontrer
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </span>
            </a>
          </div>

          <div className="hero-visual">
            <div className="steel-plate">
              <Blueprint />
            </div>
            <div className="picklist-slip" aria-hidden="true">
              <span className="slip-row">
                <span>Picklist</span>
                <span className="num">PK-2026-0201</span>
              </span>
              <span className="slip-barcode" />
              <span className="slip-row">
                <span>Tôlerie · Soudure</span>
                <span className="num">3 pièces</span>
              </span>
            </div>
            <JobCard />
          </div>
        </div>
      </section>

      {/* ============================== FAITS ============================== */}
      <div className="facts-strip">
        <div className="wrap">
          <div className="fact">
            <b>Dossier complet</b>
            <span>OR · Picklist · Facture</span>
          </div>
          <div className="fact">
            <b>{fcfaNombre(GARAGE.tauxHoraire)} FCFA / h</b>
            <span>Main-d&apos;œuvre atelier</span>
          </div>
          <div className="fact">
            <b>Orange Money</b>
            <span>Pièces payables en ligne</span>
          </div>
          <div className="fact">
            <b>Maroua · Stade</b>
            <span>Atelier & magasin</span>
          </div>
        </div>
      </div>

      <BrandsStrip />

      {/* ====================== LA CHEFFE DU GARAGE ======================== */}
      <section id="direction" className="section direction-band on-steel" aria-labelledby="titre-direction">
        <div className="wrap">
          <div className="direction-head">
            <div>
              <p className="label-sm direction-kicker">La cheffe du garage</p>
              <h2 id="titre-direction" className="display direction-title">
                La confiance a <mark>un visage.</mark>
              </h2>
            </div>
            <p className="direction-intro">
              <strong>Mme {GARAGE.rendezVousNom}</strong>{" "}tient l&apos;accueil et les rendez-vous de
              Garages CPS Maroua. C&apos;est elle qui prend votre demande, vous oriente vers le bon
              atelier et reste votre interlocutrice pour le rendez-vous.
            </p>
          </div>

          <div className="direction-grid">
            <Reveal>
              <figure className="direction-portrait">
                <div className="direction-photo">
                  <Image
                    src={GARAGE.cheffePortrait}
                    alt={`Portrait de Mme ${GARAGE.rendezVousNom}, ${GARAGE.rendezVousRole} de Garages CPS Maroua`}
                    fill
                    sizes="(max-width: 900px) 92vw, 440px"
                    className="direction-photo__img"
                  />
                </div>
                <figcaption className="direction-caption">
                  <span className="direction-caption__name">Mme {GARAGE.rendezVousNom}</span>
                  <span className="direction-caption__role">{GARAGE.rendezVousRole}</span>
                </figcaption>
                <span className="direction-stamp" aria-hidden="true">
                  Accueil
                  <br />
                  CPS Maroua
                </span>
              </figure>
            </Reveal>

            <Reveal>
              <div className="direction-main">
                <div className="direction-pillars">
                  <div className="direction-pillar">
                    <span className="direction-pillar__label">Confiance</span>
                    <p>
                      Un accueil qui écoute votre panne avant de parler devis. Un dossier clair,
                      des étapes nommées, des documents remis.
                    </p>
                  </div>
                  <div className="direction-pillar">
                    <span className="direction-pillar__label">Satisfaction</span>
                    <p>
                      Un véhicule rendu avec son histoire : ce qui a été signalé, ce qui a été
                      réparé, ce qui reste à surveiller.
                    </p>
                  </div>
                </div>

                <DirectionFilm
                  src={GARAGE.cheffeVideo}
                  poster={GARAGE.cheffeVideoPoster}
                  name={GARAGE.rendezVousNom}
                  role={GARAGE.rendezVousRole}
                />

                <div className="direction-contact">
                  <div>
                    <span className="label-sm">Votre rendez-vous, c&apos;est elle</span>
                    <p>
                      Mme {GARAGE.rendezVousNom} vous répond au{" "}
                      <a href={GARAGE.telRendezVousHref} className="num">
                        {GARAGE.telephoneRendezVous}
                      </a>
                      .
                    </p>
                  </div>
                  <a href={GARAGE.telRendezVousHref} className="btn btn-primary">
                    <Phone size={16} strokeWidth={2} aria-hidden="true" />
                    Prendre rendez-vous
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================ MOMENT TYPO ========================== */}
      <section id="engagement" className="section-tight statement-band">
        <div className="wrap statement-grid">
          <div>
            <p className="label-sm statement-kicker">La règle de la maison</p>
            <p className="display statement-display">
              Aucune pièce ne sort <mark>sans un bon signé.</mark>
            </p>
          </div>
          <div className="statement-copy">
            <p>
              Chaque pièce prélevée au magasin est pointée sur une picklist, signée par le
              contrôleur et l&apos;admin, puis rattachée au dossier et à la facture. Rien ne
              circule de mémoire.
            </p>
            <Link href="#circuit" className="btn btn-outline">
              Voir le circuit documentaire
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================ PRESTATIONS ========================== */}
      <section id="prestations" className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <h2 className="h2">Ce qui entre à l&apos;atelier</h2>
              <p className="head-note">
                Ateliers, magasin, formation professionnelle, auto-école et véhicules d'occasion. Devis
                avant intervention ; les pièces sont prélevées au magasin et
                facturées au prix affiché.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <ServiceRegister />
          </Reveal>
        </div>
      </section>

      {/* ============================== BOUTIQUE =========================== */}
      <section id="boutique" className="section on-steel">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <h2 className="h2">La boutique de l&apos;atelier</h2>
              <p className="head-note">
                Ces pièces sont réellement en stock au magasin. Retrait gratuit à
                l&apos;atelier, livraison à Maroua, paiement Orange Money.
              </p>
            </div>
          </Reveal>

          <div className="shop-on-dark">
            <Reveal delay={60}>
              <div className="shop-grid" style={{ marginTop: "1.6rem" }}>
                {vitrine.map((piece, index) => (
                  <ProductCard key={piece.id} piece={piece} index={index} />
                ))}
              </div>
            </Reveal>
          </div>

          {source === "demo" && (
            <p className="notice" style={{ marginTop: "1.2rem" }}>
              Catalogue de démonstration : le magasin n&apos;est pas joignable pour le moment.
              Appelez l&apos;atelier au {GARAGE.telephonePrincipal} pour vérifier la disponibilité.
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              marginTop: "1.8rem",
              paddingTop: "1.2rem",
              borderTop: "1px solid var(--rule)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 0.9rem" }} className="label-sm">
              <span>Orange Money</span>
              <span className="sep" aria-hidden="true">·</span>
              <span>Retrait atelier</span>
              <span className="sep" aria-hidden="true">·</span>
              <span>Livraison Maroua</span>
            </div>
            <Link href="/boutique" className="btn btn-primary">
              Voir tout le catalogue
              <ArrowUpRight size={17} strokeWidth={2.1} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* =============================== CIRCUIT =========================== */}
      <section id="circuit" className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <h2 className="h2">Un véhicule, un dossier.</h2>
              <p className="head-note">
                Le circuit est tenu par l&apos;application de l&apos;atelier : à chaque
                étape correspond un document signé, consultable par le client.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="process-rail">
              {CIRCUIT_DOCUMENTAIRE.map((etape) => (
                <div className="process-step" key={etape.no}>
                  <span className="step-no num">{etape.no}</span>
                  <h3 className="step-name">{etape.nom}</h3>
                  <p className="step-desc">{etape.description}</p>
                  <span className="doc-chip">{etape.document}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              marginTop: "1.6rem",
            }}
          >
            <p className="label-sm muted" style={{ letterSpacing: "0.05em", textTransform: "none", maxWidth: "52ch" }}>
              Vous êtes déjà client ? Le suivi de vos réparations et de vos factures est
              disponible dans votre espace personnel.
            </p>
            <Link href="/connexion" className="btn btn-outline btn-sm">
              Espace client
            </Link>
          </div>
        </div>
      </section>

      {/* ============================== MAISON ============================= */}
      <section id="maison" className="section" style={{ background: "var(--paper-deep)" }}>
        <div className="wrap maison-grid">
          <Reveal>
            <div>
              <h2 className="h2">Centre Polytechnique du Sahel</h2>
              <p style={{ marginTop: "1rem", maxWidth: "46ch", lineHeight: 1.6, color: "var(--ink-2)" }}>
                Garages CPS Maroua est l&apos;atelier du <b>Centre Polytechnique du Sahel
                (Sarl)</b>, face au Stade Municipal. Cinq activités sous la même
                enseigne, dont un centre de formation professionnelle agréé et la vente de
                véhicules d'occasion.
              </p>
              <div className="pillar-list">
                {PILIERS_ENSEIGNE.map((pilier) => (
                  <div className="pillar" key={pilier}>
                    <span className="pillar-dot" aria-hidden="true" />
                    {pilier}
                  </div>
                ))}
              </div>
              <p className="label-sm muted" style={{ marginTop: "1.2rem", letterSpacing: "0.05em", textTransform: "none", maxWidth: "48ch" }}>
                Formation agréée par arrêté du Ministère de l&apos;Emploi et de la Formation
                Professionnelle — références officielles ci-contre.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="legal-plate">
              <div className="legal-plate-head">
                <span className="label-sm">Mentions officielles</span>
                <span className="label-sm num">{GARAGE.mentions.rccm}</span>
              </div>
              <dl className="legal-plate-body">
                <div className="legal-line">
                  <dt>Raison sociale</dt>
                  <dd>Centre Polytechnique du Sahel (Sarl)</dd>
                </div>
                <div className="legal-line">
                  <dt>Siège</dt>
                  <dd>Face Stade Municipal, BP 313 — Maroua, Cameroun</dd>
                </div>
                <div className="legal-line">
                  <dt>Décision</dt>
                  <dd>{GARAGE.mentions.decision}</dd>
                </div>
                <div className="legal-line">
                  <dt>Arrêté</dt>
                  <dd>{GARAGE.mentions.arrete}</dd>
                </div>
                <div className="legal-line">
                  <dt>Compte bancaire</dt>
                  <dd>{GARAGE.mentions.banque}</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== CONTACT ============================ */}
      <section id="contact" className="section">
        <div className="wrap contact-grid">
          <Reveal>
            <div>
              <h2 className="h2">Parlons de votre véhicule.</h2>
              <p style={{ marginTop: "1rem", maxWidth: "42ch", lineHeight: 1.6, color: "var(--ink-2)" }}>
                Un bruit, un voyant, une pièce introuvable ? Appelez l&apos;atelier ou
                écrivez sur WhatsApp. Pour un devis, le formulaire en haut de page suffit.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", marginTop: "1.5rem" }}>
                <a href={GARAGE.telRendezVousHref} className="btn btn-primary">
                  <Phone size={16} strokeWidth={2} aria-hidden="true" />
                  Prendre rendez-vous
                </a>
                <a href={GARAGE.telHref} className="btn btn-outline">
                  Appeler l&apos;atelier
                </a>
                <a href={GARAGE.whatsappRendezVous} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  <MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
                  WhatsApp
                </a>
                <a href={GARAGE.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  <MapPin size={16} strokeWidth={2} aria-hidden="true" />
                  Itinéraire
                </a>
              </div>

              <p style={{ marginTop: "1.2rem" }}>
                <a href={GARAGE.telRendezVousHref} className="link" style={{ fontWeight: 600 }}>
                  Rendez-vous : {GARAGE.telephoneRendezVous}
                </a>{" "}
                — {GARAGE.rendezVousNom}, {GARAGE.rendezVousRole}
              </p>

              <p style={{ marginTop: "1rem" }}>
                <a href={GARAGE.telHref} className="tel-big num">
                  {GARAGE.telephonePrincipal}
                </a>
              </p>
              <p className="label-sm muted" style={{ marginTop: "0.5rem", letterSpacing: "0.06em" }}>
                Second numéro : {GARAGE.telephoneSecondaire}
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="contact-lines">
              <a className="contact-line" href={GARAGE.mapsUrl} target="_blank" rel="noopener noreferrer">
                <span className="contact-key">Atelier</span>
                <span className="contact-value">
                  {GARAGE.adresseLigne1}
                  <br />
                  {GARAGE.adresseLigne2}
                </span>
              </a>
              <a className="contact-line" href={GARAGE.telHref}>
                <span className="contact-key">Téléphone</span>
                <span className="contact-value num">{GARAGE.telephonePrincipal}</span>
              </a>
              <a className="contact-line" href={GARAGE.telRendezVousHref}>
                <span className="contact-key">Rendez-vous</span>
                <span className="contact-value num">
                  {GARAGE.telephoneRendezVous}
                  <br />
                  <span className="label-sm muted" style={{ letterSpacing: "0.04em" }}>
                    {GARAGE.rendezVousNom} — {GARAGE.rendezVousRole}
                  </span>
                </span>
              </a>
              <a className="contact-line" href={GARAGE.telDirectionHref}>
                <span className="contact-key">Direction</span>
                <span className="contact-value num">
                  {GARAGE.telephoneDirection}
                  <br />
                  <span className="label-sm muted" style={{ letterSpacing: "0.04em" }}>
                    {GARAGE.directionNom}
                  </span>
                </span>
              </a>
              <a className="contact-line" href={GARAGE.mailto}>
                <span className="contact-key">E-mail</span>
                <span className="contact-value">{GARAGE.email}</span>
              </a>
              <div className="contact-line">
                <span className="contact-key">Pièces</span>
                <span className="contact-value">
                  Retrait à l&apos;atelier · livraison Maroua
                </span>
              </div>
              <div className="contact-line">
                <span className="contact-key">Paiement</span>
                <span className="contact-value">
                  Orange Money en ligne · espèces à l&apos;atelier
                </span>
              </div>
              <div className="contact-line">
                <span className="contact-key">Enseigne</span>
                <span className="contact-value">{GARAGE.raisonSociale}</span>
              </div>
            </div>

            <div
              style={{
                marginTop: "1.5rem",
                border: "1px dashed var(--rule-strong)",
                padding: "1rem",
                display: "flex",
                gap: "0.7rem",
                alignItems: "flex-start",
                borderRadius: "3px",
              }}
            >
              <Wrench size={18} strokeWidth={1.8} aria-hidden="true" style={{ flex: "none", marginTop: "0.15rem" }} />
              <p className="label-sm" style={{ letterSpacing: "0.04em", textTransform: "none", lineHeight: 1.55 }}>
                Poids lourds et flottes : appelez avant de passer, nous calons le
                véhicule sur un créneau de l&apos;atelier.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
