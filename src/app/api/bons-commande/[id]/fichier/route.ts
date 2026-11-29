import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ROLES_AUTORISES = ["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  const utilisateur = session?.user as { id?: string } | undefined;
  if (!utilisateur?.id) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const enBase = await db.user.findUnique({
    where: { id: utilisateur.id },
    select: { role: true, isActive: true },
  });
  if (!enBase?.isActive || !ROLES_AUTORISES.includes(enBase.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const bon = await db.bonCommande.findUnique({
    where: { id },
    select: { fichierData: true, fichierNom: true, fichierType: true },
  });
  if (!bon?.fichierData) {
    return NextResponse.json({ error: "Aucun scan pour ce bon" }, { status: 404 });
  }

  const nom = (bon.fichierNom ?? "bon-de-commande").replace(/[^\w.\- ]/g, "_");
  return new NextResponse(new Uint8Array(bon.fichierData), {
    headers: {
      "Content-Type": bon.fichierType ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${nom}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
