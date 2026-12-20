import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth-utils";
import { getDossierById } from "@/lib/actions/processus";
import { DossierWorkspace } from "@/components/processus/dossier-workspace";
import { chargerPermissionsUtilisateur } from "@/lib/permissions-server";

export default async function DossierPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ onglet?: string }>;
}) {
  const session = await requireRole(["ADMIN", "CONTROLEUR", "RECEPTIONNISTE", "MAGASINIER"]);
  const userId = (session.user as any).id as string;
  const role = (session.user as any).role as string;
  const acces = await chargerPermissionsUtilisateur(userId, role);
  const { id } = await params;
  const { onglet } = await searchParams;
  const dossier = await getDossierById(id);
  if (!dossier) notFound();
  return (
    <DossierWorkspace
      dossier={dossier}
      actions={acces?.permissions.actions ?? {}}
      ongletInitial={onglet}
    />
  );
}
