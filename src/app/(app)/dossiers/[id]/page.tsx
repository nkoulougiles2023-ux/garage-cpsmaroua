import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth-utils";
import { getDossierById } from "@/lib/actions/processus";
import { DossierWorkspace } from "@/components/processus/dossier-workspace";

export default async function DossierPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["ADMIN", "CONTROLEUR", "RECEPTIONNISTE", "MAGASINIER"]);
  const { id } = await params;
  const dossier = await getDossierById(id);
  if (!dossier) notFound();
  return <DossierWorkspace dossier={dossier} />;
}
