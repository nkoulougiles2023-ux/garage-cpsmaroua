import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Site public : accueil, boutique, commandes en ligne, connexion, webhooks.
  const routesPubliquesExactes = ["/"];
  const prefixesPublics = [
    "/boutique",
    "/connexion",
    "/inscription",
    "/mot-de-passe-oublie",
    "/api/auth",
    "/api/webhooks",
    "/api/boutique",
  ];

  const estPublic =
    routesPubliquesExactes.includes(pathname) ||
    prefixesPublics.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  if (estPublic) {
    return NextResponse.next();
  }

  if (!req.auth) {
    return NextResponse.redirect(new URL("/connexion", req.url));
  }

  return NextResponse.next();
});

export const config = {
  // Exclude Next internals and any file with an extension (public/* assets)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
