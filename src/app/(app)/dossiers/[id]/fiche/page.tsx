import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth-utils";
import { getDossierById } from "@/lib/actions/processus";
import { chargerPermissionsUtilisateur } from "@/lib/permissions-server";
import { NouveauDossierForm } from "@/components/processus/nouveau-dossier-form";
import { Button } from "@/components/ui/button";

export default async function FicheEnregistrementPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR", "MAGASINIER"]);
  const userId = (session.user as any).id as string;
  const role = (session.user as any).role as string;
  const acces = await chargerPermissionsUtilisateur(userId, role);
  if (!acces?.permissions.actions["dossier.fiche"]) redirect("/non-autorise");

  const { id } = await params;
  const dossier = await getDossierById(id);
  if (!dossier) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" className="-ml-2 mb-2" nativeButton={false} render={<Link href={`/dossiers/${dossier.id}`} />}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Retour au dossier
        </Button>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Dossier {dossier.numeroOR} · Fiche {dossier.ficheEnregistrement?.numero ?? "—"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Fiche de renseignement</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Complétez ou corrigez les informations du client, du véhicule et de l’état d’entrée. Les informations
          enregistrées alimentent ensuite l’expertise, le devis, la proforma et la facture.
        </p>
      </div>
      <NouveauDossierForm dossier={dossier} />
    </div>
  );
}
