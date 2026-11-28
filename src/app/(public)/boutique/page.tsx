import type { Metadata } from "next";
import Link from "next/link";

import { BoutiqueCatalogue } from "@/components/public/boutique-catalogue";
import { getCataloguePublic } from "@/lib/boutique/queries";
import { GARAGE } from "@/lib/boutique/config";
import { fcfa } from "@/lib/boutique/format";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Boutique pièces détachées",
  description:
    "Pièces détachées disponibles au magasin des Garages CPS Maroua : filtration, freinage, suspension, moteur, électricité, pneumatique, lubrifiants. Paiement Orange Money, retrait à l'atelier ou livraison à Maroua.",
  alternates: { canonical: "/boutique" },
};

export default async function Boutique() {
  const { pieces, source } = await getCataloguePublic();

  return (
    <>
      <section className="shop-hero">
        <div className="wrap">
          <h1 className="display shop-h1">
            Les pièces du magasin,{" "}
            <mark style={{ background: "var(--signal)", paddingInline: "0.08em" }}>sans détour.</mark>
          </h1>
          <p className="hero-lede" style={{ marginTop: "1rem" }}>
            Chaque référence ci-dessous est comptée dans le stock de l&apos;atelier.
            Commandez en ligne, payez par Orange Money, retirez à l&apos;atelier ou
            faites-vous livrer à Maroua.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem 1.4rem",
              marginTop: "1.2rem",
              paddingTop: "1rem",
              borderTop: "1px solid var(--rule)",
            }}
            className="label-sm"
          >
            <span>Orange Money</span>
            <span className="sep" aria-hidden="true">·</span>
            <span>Retrait atelier gratuit</span>
            <span className="sep" aria-hidden="true">·</span>
            <span>Livraison Maroua {fcfa(GARAGE.fraisLivraisonMaroua)}</span>
            <span className="sep" aria-hidden="true">·</span>
            <span>Offerte dès {fcfa(GARAGE.seuilLivraisonOfferte)}</span>
          </div>
        </div>
      </section>

      <div className="wrap">
        <BoutiqueCatalogue pieces={pieces} source={source} />
      </div>

      <section className="section-tight" style={{ background: "var(--paper-deep)", borderTop: "1px solid var(--rule)" }}>
        <div className="wrap">
          <h2 className="h3" style={{ marginBottom: "1.2rem" }}>
            Comment se passe une commande
          </h2>
          <div className="process-rail" style={{ gridTemplateColumns: "repeat(3, minmax(0,1fr))" }}>
            <div className="process-step">
              <span className="step-no num">01</span>
              <h3 className="step-name">Panier</h3>
              <p className="step-desc">
                Ajoutez vos pièces. Le stock est vérifié au moment de la commande,
                pas seulement à l&apos;affichage.
              </p>
              <span className="doc-chip">Stock magasin</span>
            </div>
            <div className="process-step">
              <span className="step-no num">02</span>
              <h3 className="step-name">Paiement Orange Money</h3>
              <p className="step-desc">
                Réglez par Orange Money. Sans compte marchand en ligne, le paiement
                se fait par #150# avec la référence de votre commande.
              </p>
              <span className="doc-chip">Référence CMD</span>
            </div>
            <div className="process-step">
              <span className="step-no num">03</span>
              <h3 className="step-name">Retrait ou livraison</h3>
              <p className="step-desc">
                Retirez au magasin face au Stade Municipal, ou faites livrer dans
                Maroua. L&apos;atelier vous appelle pour caler le retrait.
              </p>
              <span className="doc-chip">Bon de sortie</span>
            </div>
          </div>
          <p className="label-sm muted" style={{ marginTop: "1.2rem", letterSpacing: "0.04em", textTransform: "none" }}>
            Une pièce absente du catalogue ?{" "}
            <a href={GARAGE.telHref} className="link">
              Appelez le magasin
            </a>{" "}
            — nous vérifions le stock et les délais d&apos;approvisionnement.
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
          <div>
            <h2 className="h3">Besoin d&apos;une pièce montée ?</h2>
            <p className="label-sm muted" style={{ marginTop: "0.5rem", letterSpacing: "0.04em", textTransform: "none" }}>
              L&apos;atelier peut poser la pièce commandée : demandez un devis avec la référence.
            </p>
          </div>
          <Link href="/#devis" className="btn btn-primary">
            Demander un devis
          </Link>
        </div>
      </section>
    </>
  );
}
