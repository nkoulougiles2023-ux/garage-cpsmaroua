import Link from "next/link";
import { requireRole } from "@/lib/auth-utils";
import { getDossiers } from "@/lib/actions/processus";
import { chargerPermissionsUtilisateur } from "@/lib/permissions-server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, ClipboardList, Plus } from "lucide-react";
import { EtapeProcessus } from "@prisma/client";

const ETAPES: { cle: EtapeProcessus; label: string }[] = [
  { cle: "ENREGISTREMENT", label: "Enregistrement" },
  { cle: "EXPERTISE", label: "Expertise" },
  { cle: "DEVIS", label: "Devis" },
  { cle: "BON_COMMANDE", label: "Bon de commande" },
  { cle: "PROFORMA", label: "Proforma" },
  { cle: "TRAVAUX", label: "Travaux" },
  { cle: "FACTURE", label: "Facture" },
  { cle: "LIVRAISON", label: "Livraison" },
  { cle: "CLOTURE", label: "Clôturé" },
];

export default async function DossiersPage() {
  const session = await requireRole(["ADMIN", "CONTROLEUR", "RECEPTIONNISTE", "MAGASINIER"]);
  const userId = (session.user as any).id as string;
  const role = (session.user as any).role as string;
  const acces = await chargerPermissionsUtilisateur(userId, role);
  const peutCreer = acces?.permissions.actions["dossier.creer"] === true;
  const dossiers = await getDossiers();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Processus CPS</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Dossiers véhicules</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enregistrement → expertise → devis → bon de commande → proforma → travaux → facture → livraison.
          </p>
        </div>
        {peutCreer && (
          <Button nativeButton={false} render={<Link href="/dossiers/nouveau" />}>
            <Plus className="mr-1 h-4 w-4" />
            Nouveau dossier
          </Button>
        )}
      </div>

      {dossiers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardList className="mb-3 h-9 w-9 text-muted-foreground" />
            <p className="font-medium">Aucun dossier pour l&apos;instant</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Créez le premier dossier : la fiche d&apos;enregistrement est générée automatiquement.
            </p>
            {peutCreer && (
              <Button className="mt-5" nativeButton={false} render={<Link href="/dossiers/nouveau" />}>
                Nouveau dossier
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {dossiers.map((dossier) => {
            const etapeIndex = Math.max(0, ETAPES.findIndex((e) => e.cle === dossier.etape));
            const etape = ETAPES[etapeIndex] ?? ETAPES[0];
            return (
              <Link key={dossier.id} href={`/dossiers/${dossier.id}`} className="group">
                <Card className="transition-colors group-hover:border-primary/40">
                  <CardContent className="flex flex-wrap items-center gap-4 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <ClipboardList className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {dossier.numeroOR} — {dossier.vehicle.marque} {dossier.vehicle.modele}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {dossier.vehicle.matricule} · {dossier.vehicle.client.prenom} {dossier.vehicle.client.nom}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="outline">{etape.label}</Badge>
                      <div className="hidden items-center gap-1 sm:flex">
                        {ETAPES.slice(0, 8).map((item, index) => (
                          <span
                            key={item.cle}
                            className={`h-1.5 w-4 rounded-full ${index <= etapeIndex ? "bg-primary" : "bg-muted"}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(dossier.dateEntree).toLocaleDateString("fr-FR")}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
