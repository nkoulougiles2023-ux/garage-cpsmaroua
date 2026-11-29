import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AttestationPdf } from "@/lib/pdf/attestation-pdf";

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
  const facture = await db.facture.findUnique({
    where: { id },
    include: {
      client: true,
      ordreReparation: {
        include: {
          vehicle: true,
          picklists: { include: { items: { include: { piece: true } } } },
          ficheCloture: { select: { signatureAdmin: true, signatureControleur: true } },
        },
      },
    },
  });

  if (!facture) {
    return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
  }
  if (!personnel && !(clientIdSession && facture.clientId === clientIdSession)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  try {
    const document = React.createElement(AttestationPdf, { data: facture });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(document as any);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="Attestation-${facture.numeroFacture}.pdf"`,
      },
    });
  } catch (erreur) {
    console.error("Erreur génération attestation:", erreur);
    return NextResponse.json({ error: "Erreur lors de la génération de l'attestation" }, { status: 500 });
  }
}
