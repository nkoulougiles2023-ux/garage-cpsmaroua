import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BordereauSortiePdf } from "@/lib/pdf/bordereau-sortie-pdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  const clientIdSession = (session.user as { clientId?: string | null }).clientId;
  const personnel = ["ADMIN", "RECEPTIONNISTE", "MAGASINIER", "CONTROLEUR"].includes(role ?? "");

  const { id } = await params;
  const creance = await db.creance.findUnique({
    where: { id },
    include: {
      facture: true,
      client: true,
      autorisePar: { select: { prenom: true, nom: true } },
      ordreReparation: {
        include: {
          vehicle: true,
          ficheCloture: { select: { signatureAdmin: true } },
        },
      },
      echeances: { orderBy: { ordre: "asc" } },
    },
  });
  if (!creance) {
    return NextResponse.json({ error: "Autorisation introuvable" }, { status: 404 });
  }
  if (!personnel && !(clientIdSession && creance.clientId === clientIdSession)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  try {
    const document = React.createElement(BordereauSortiePdf, { data: creance });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(document as any);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="Bordereau-sortie-${creance.facture.numeroFacture}.pdf"`,
      },
    });
  } catch (erreur) {
    console.error("Erreur génération bordereau:", erreur);
    return NextResponse.json({ error: "Erreur lors de la génération du bordereau" }, { status: 500 });
  }
}
