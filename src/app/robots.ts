import type { MetadataRoute } from "next";

function base(): string {
  const explicite = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicite) return explicite.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "https://garage-cpsmaroua.vercel.app";
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/boutique"],
        disallow: [
          "/api/",
          "/dashboard",
          "/ordres",
          "/vehicules",
          "/magasin",
          "/picklists",
          "/factures",
          "/paiements",
          "/rapports",
          "/utilisateurs",
          "/parametres",
          "/reception",
          "/controleur",
          "/commandes-boutique",
          "/mes-reparations",
          "/mes-factures",
          "/connexion",
          "/boutique/panier",
          "/boutique/commande/",
        ],
      },
    ],
    sitemap: `${base()}/sitemap.xml`,
  };
}
