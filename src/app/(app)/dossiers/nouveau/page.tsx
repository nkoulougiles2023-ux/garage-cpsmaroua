import Link from "next/link";
import { requireRole } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { NouveauDossierForm } from "@/components/processus/nouveau-dossier-form";

export default async function NouveauDossierPage() {
  await requireRole(["ADMIN", "RECEPTIONNISTE"]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Processus CPS · Étape 1</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Fiche d&apos;enregistrement</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Enregistrez le client, les paramètres du véhicule, les pannes déclarées et l&apos;état de l&apos;entrée.
            La fiche officielle et l&apos;ordre de réparation sont générés automatiquement.
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/dossiers" />}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Dossiers
        </Button>
      </div>
      <NouveauDossierForm />
    </div>
  );
}
