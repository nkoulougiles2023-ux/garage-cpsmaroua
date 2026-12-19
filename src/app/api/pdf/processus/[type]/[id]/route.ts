import { NextRequest, NextResponse } from "next/server";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { FicheEnregistrementPdf } from "@/lib/pdf/cps/fiche-enregistrement";
import { FicheExpertisePdf } from "@/lib/pdf/cps/fiche-expertise";
import { FicheDiagnosticPdf } from "@/lib/pdf/cps/fiche-diagnostic";
import { BordereauLivraisonPdf } from "@/lib/pdf/cps/bordereau-livraison";
import { DevisPdf } from "@/lib/pdf/cps/devis";
import { FactureProcessusPdf } from "@/lib/pdf/cps/facture";
import { BonCommandePdf } from "@/lib/pdf/cps/bon-commande";

export const runtime = "nodejs";

const PERSONNEL = ["ADMIN", "RECEPTIONNISTE", "MAGASINIER", "CONTROLEUR"];

/**
 * Documents du processus CPS.
 * GET /api/pdf/processus/fiche-enregistrement/[id]
 * GET /api/pdf/processus/expertise/[id]
 * GET /api/pdf/processus/bordereau-livraison/[id]
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role ?? "";
  const clientId = (session.user as { clientId?: string | null }).clientId ?? null;
  const personnel = PERSONNEL.includes(role);
  const estMonDossier = (dossierClientId?: string | null) =>
    Boolean(clientId && dossierClientId && clientId === dossierClientId);

  const { type, id } = await params;

  try {
    let document: React.ReactElement;
    let filename: string;

    if (type === "fiche-enregistrement") {
      const fiche = await db.ficheEnregistrement.findUnique({
        where: { id },
        include: { ordreReparation: { include: { vehicle: { include: { client: true } } } } },
      });
      if (!fiche) return NextResponse.json({ error: "Fiche introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(fiche.ordreReparation.vehicle.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(FicheEnregistrementPdf, { data: fiche });
      filename = `Fiche-enregistrement-${fiche.numero}.pdf`;
    } else if (type === "expertise") {
      const fiche = await db.ficheExpertise.findUnique({
        where: { id },
        include: { ordreReparation: { include: { vehicle: { include: { client: true } } } } },
      });
      if (!fiche) return NextResponse.json({ error: "Expertise introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(fiche.ordreReparation.vehicle.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(FicheExpertisePdf, { data: fiche });
      filename = `Rapport-expertise-${fiche.numero}.pdf`;
    } else if (type === "diagnostic") {
      const fiche = await db.ficheExpertise.findUnique({
        where: { id },
        include: { ordreReparation: { include: { vehicle: { include: { client: true } } } } },
      });
      if (!fiche) return NextResponse.json({ error: "Fiche de diagnostic introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(fiche.ordreReparation.vehicle.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(FicheDiagnosticPdf, { data: fiche });
      filename = `Fiche-diagnostic-${fiche.numero}.pdf`;
    } else if (type === "bordereau-livraison") {
      const bordereau = await db.bordereauLivraison.findUnique({
        where: { id },
        include: { ordreReparation: { include: { vehicle: { include: { client: true } } } } },
      });
      if (!bordereau) return NextResponse.json({ error: "Bordereau introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(bordereau.ordreReparation.vehicle.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(BordereauLivraisonPdf, { data: bordereau });
      filename = `Bordereau-livraison-${bordereau.numero}.pdf`;
    } else if (type === "devis") {
      const devis = await db.devis.findUnique({
        where: { id },
        include: {
          ordreReparation: { include: { vehicle: { include: { client: true } } } },
          lignes: { orderBy: { ordre: "asc" } },
        },
      });
      if (!devis) return NextResponse.json({ error: "Devis introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(devis.ordreReparation.vehicle.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(DevisPdf, { data: devis });
      filename = `Devis-${devis.numero}.pdf`;
    } else if (type === "bon-commande") {
      const bon = await db.bonCommande.findUnique({
        where: { id },
        include: { client: true, ordreReparation: { include: { vehicle: true } }, devis: true },
      });
      if (!bon) return NextResponse.json({ error: "Bon de commande introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(bon.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(BonCommandePdf, { data: bon });
      filename = `Bon-commande-${bon.numero}.pdf`;
    } else if (type === "facture" || type === "proforma") {
      const facture = await db.facture.findUnique({
        where: { id },
        include: {
          ordreReparation: {
            include: {
              vehicle: { include: { client: true } },
              bonsCommande: { orderBy: { createdAt: "desc" }, take: 1 },
            },
          },
        },
      });
      if (!facture) return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
      if (!personnel && !estMonDossier(facture.clientId)) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
      }
      document = React.createElement(FactureProcessusPdf, { data: { ...facture, __proforma: type === "proforma" } });
      filename = `${type === "proforma" ? "Proforma" : "Facture"}-${facture.proformaNumero ?? facture.numeroFacture}.pdf`;
    } else {
      return NextResponse.json({ error: "Type de document inconnu" }, { status: 400 });
    }

    const buffer = await renderToBuffer(document as Parameters<typeof renderToBuffer>[0]);
    const bytes = new Uint8Array(buffer);

    return new NextResponse(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF processus:", error);
    return NextResponse.json({ error: "Génération du PDF impossible" }, { status: 500 });
  }
}
