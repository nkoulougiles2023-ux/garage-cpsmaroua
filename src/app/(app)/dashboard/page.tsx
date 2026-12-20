import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Settings2, Users } from "lucide-react";
import { requireAuth } from "@/lib/auth-utils";
import { getDashboardStats } from "@/lib/actions/dashboard";
import { TAUX_HORAIRE_MAIN_OEUVRE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { CockpitHero } from "@/components/dashboard/cockpit-hero";
import { CashflowSignal } from "@/components/dashboard/cashflow-signal";
import { PriorityRadar } from "@/components/dashboard/priority-radar";
import { DossiersMouvement } from "@/components/dashboard/dossiers-mouvement";
import { QuickActions, StockPanel } from "@/components/dashboard/stock-actions";
import { formaterFcfa } from "@/components/dashboard/dashboard-utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireAuth();
  const role = (session?.user as { role?: string })?.role as string;

  if (role === "MAGASINIER") redirect("/magasin/dashboard");
  if (role === "RECEPTIONNISTE") redirect("/reception/dashboard");
  if (role === "CONTROLEUR") redirect("/controleur");
  if (role === "CLIENT") redirect("/mes-reparations");
  if (role !== "ADMIN") redirect("/non-autorise");

  const stats = await getDashboardStats();

  const dateBrute = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Douala",
  }).format(new Date());
  const dateDuJour = dateBrute.charAt(0).toUpperCase() + dateBrute.slice(1);
  const nomAffiche = session?.user?.name ?? "Administrateur";

  const dossiersBonCommande =
    stats.etapesActives.find((etape) => etape.etape === "BON_COMMANDE")?.count ?? 0;
  const dernierPaiement = stats.paiementsRecents[0]
    ? {
        montant: stats.paiementsRecents[0].montant,
        numeroOR: stats.paiementsRecents[0].numeroOR,
        methode: stats.paiementsRecents[0].methode,
        date: stats.paiementsRecents[0].date,
      }
    : null;

  return (
    <div className="space-y-5 pb-16">
      <CockpitHero
        nomAffiche={nomAffiche}
        dateDuJour={dateDuJour}
        ordresActifs={stats.vehiculesAuGarage}
        ordresEnCours={stats.ordresEnCours}
        ordresEnAttente={stats.ordresEnAttente}
        etapes={stats.etapesActives}
        dernierPaiement={dernierPaiement}
        prochaineEcheance={stats.prochaineEcheance}
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="order-2 min-w-0 xl:order-1 xl:col-span-8">
          <CashflowSignal
            data={stats.revenusParMois}
            revenusMois={stats.revenusMois}
            revenusMoisPrecedent={stats.revenusMoisPrecedent}
            revenusTotal={stats.revenusTotal}
            paiementsMoisCount={stats.paiementsMoisCount}
            paiementsTotalCount={stats.paiementsTotalCount}
            impayes={stats.impayes}
            paiementsParMethode={stats.paiementsParMethode}
            paiementsRecents={stats.paiementsRecents}
          />
        </div>
        <div className="order-1 min-w-0 xl:order-2 xl:col-span-4">
          <PriorityRadar
            ordresEnAttente={stats.ordresEnAttente}
            dossiersBonCommande={dossiersBonCommande}
            impayes={stats.impayes}
            prochaineEcheance={stats.prochaineEcheance}
            picklistsAValider={stats.picklistsAValider}
            stockAlertes={stats.stockAlertes}
            piecesEnStock={stats.piecesEnStock}
            stockRuptures={stats.stockRuptures}
          />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <DossiersMouvement
            dossiers={stats.dossiersActifs}
            totalActifs={stats.vehiculesAuGarage}
          />
        </div>
        <div className="min-w-0 space-y-5 xl:col-span-4">
          <StockPanel
            pieces={stats.stockPieces}
            piecesEnStock={stats.piecesEnStock}
            stockUnites={stats.stockUnites}
            stockRuptures={stats.stockRuptures}
            stockAlertes={stats.stockAlertes}
          />
          <QuickActions bonsActifs={stats.bonsActifs} impayes={stats.impayes} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 pt-1 text-[10.5px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            Main-d&apos;œuvre{" "}
            <strong className="font-semibold text-foreground">
              {formaterFcfa(TAUX_HORAIRE_MAIN_OEUVRE)} / h
            </strong>
          </span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span>
            {stats.clientsTotal} clients <span className="text-border">·</span> {stats.vehiculesTotal}{" "}
            véhicules au fichier
          </span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span>{stats.utilisateursActifs} utilisateurs actifs</span>
          <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
          <span>
            {stats.orMois} fiche{stats.orMois > 1 ? "s" : ""} ouverte
            {stats.orMois > 1 ? "s" : ""} ce mois
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/utilisateurs" />}
            className="h-7 rounded-full px-2.5 text-[10.5px]"
          >
            <Users className="mr-1 h-3 w-3" aria-hidden="true" />
            Utilisateurs
          </Button>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/parametres" />}
            className="h-7 rounded-full px-2.5 text-[10.5px]"
          >
            <Settings2 className="mr-1 h-3 w-3" aria-hidden="true" />
            Paramètres
          </Button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/rapports" />}
            className="h-7 rounded-full px-2.5 text-[10.5px]"
          >
            Rapports
            <ArrowUpRight className="ml-1 h-3 w-3" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
