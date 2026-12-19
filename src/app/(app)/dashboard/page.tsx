import { requireAuth } from "@/lib/auth-utils";
import { getDashboardStats } from "@/lib/actions/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RevenueOverviewCard, type StatAccent } from "@/components/admin-dashboard-cards";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import {
  ArrowRight,
  Car,
  ClipboardList,
  CreditCard,
  FileCheck2,
  HandCoins,
  Package,
  Plus,
  ReceiptText,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StatutOR } from "@prisma/client";

const statutStyles: Record<StatutOR, { classe: string; point: string; label: string }> = {
  EN_ATTENTE: {
    classe: "border-amber-200 bg-amber-50 text-amber-800",
    point: "bg-amber-500",
    label: "En attente",
  },
  EN_COURS: {
    classe: "border-blue-200 bg-blue-50 text-blue-800",
    point: "bg-blue-500",
    label: "En cours",
  },
  CLOTURE: {
    classe: "border-emerald-200 bg-emerald-50 text-emerald-800",
    point: "bg-emerald-500",
    label: "Clôturé",
  },
};

const ACTIONS_RAPIDES = [
  {
    href: "/dossiers/nouveau",
    label: "Nouvelle fiche",
    description: "Client, véhicule, pannes et signature",
    icon: Car,
  },
  {
    href: "/bons-commande",
    label: "Bons de commande",
    description: "Scanner un bon société et suivre l’échéance",
    icon: FileCheck2,
  },
  {
    href: "/creances",
    label: "Recouvrement",
    description: "Soldes impayés, échéanciers et relances",
    icon: HandCoins,
  },
  {
    href: "/facturation-modeles",
    label: "Modèles de facturation",
    description: "TVA, AIR/IR et documents par société",
    icon: ReceiptText,
  },
];

export default async function DashboardPage() {
  const session = await requireAuth();
  const role = (session?.user as any)?.role as string;

  if (role === "MAGASINIER") redirect("/magasin/dashboard");
  if (role === "RECEPTIONNISTE") redirect("/reception/dashboard");
  if (role === "CONTROLEUR") redirect("/controleur");
  if (role === "CLIENT") redirect("/mes-reparations");
  if (role !== "ADMIN") redirect("/non-autorise");

  const stats = await getDashboardStats();

  const dateDuJour = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const nomAffiche = session?.user?.name ?? "Administrateur";

  const indicateurs = [
    {
      label: "Véhicules au garage",
      valeur: stats.vehiculesAuGarage,
      note: "Dossiers non clôturés",
      icon: "vehicules" as const,
      accent: "primary" as StatAccent,
      href: "/ordres",
    },
    {
      label: "OR en cours",
      valeur: stats.ordresEnCours,
      note: "Réparations actives",
      icon: "ordres" as const,
      accent: "chart-2" as StatAccent,
      href: "/ordres",
    },
    {
      label: "Pièces en stock",
      valeur: stats.piecesEnStock,
      note: "Références disponibles",
      icon: "pieces" as const,
      accent: "chart-3" as StatAccent,
      href: "/magasin",
    },
    {
      label: "Encaissé ce mois",
      valeur: `${stats.revenusMois.toLocaleString("fr-FR")} FCFA`,
      note: "Paiements enregistrés",
      icon: "caisse" as const,
      accent: "amber" as StatAccent,
      href: "/paiements",
    },
  ];

  return (
    <div className="space-y-8">
      {/* En-tête de page — fond organique lent, contenu au-dessus */}
      <div className="relative isolate overflow-hidden rounded-[1.6rem] px-1 py-3 sm:px-3">
        <div className="morph-blob morph-blob--sage" aria-hidden="true" />
        <div className="morph-blob morph-blob--sun" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {dateDuJour}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Bonjour, {nomAffiche}{" "}
              <span className="emoji-bounce" aria-hidden="true">👋</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Vue d’ensemble de l’atelier, du magasin et de la caisse.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} className="neon-cta" render={<Link href="/dossiers/nouveau" />}>
              <Plus className="mr-1 h-4 w-4" />
              Nouvelle fiche
            </Button>
            <Button nativeButton={false} variant="outline" render={<Link href="/ordres" />}>
              Voir les dossiers
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Indicateurs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicateurs.map((item) => (
          <Link key={item.label} href={item.href} className="block h-full">
            <DashboardStatCard
              label={item.label}
              value={item.valeur}
              hint={item.note}
              icon={item.icon}
              accent={item.accent}
            />
          </Link>
        ))}
      </div>

      {/* Encaissements — composant 21st.dev */}
      <RevenueOverviewCard
        title="Encaissements de l’atelier"
        description="7 derniers mois — paiements enregistrés"
        data={stats.revenusParMois}
        currency="XAF"
        action={
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/rapports" />}>
            Rapports
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Dossiers récents */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">Dossiers récents</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Les derniers ordres de réparation ouverts.
              </p>
            </div>
            <Button
              nativeButton={false}
              variant="ghost"
              size="sm"
              render={<Link href="/ordres" />}
            >
              Tout voir
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {stats.ordresRecents.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
                <ClipboardList className="mb-3 h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium">Aucun dossier pour l’instant</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Créez une réception pour ouvrir le premier ordre de réparation.
                </p>
                <Button
                  nativeButton={false}
                  size="sm"
                  className="mt-4"
                  render={<Link href="/dossiers/nouveau" />}
                >
                  Nouvelle fiche
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {stats.ordresRecents.map((or) => {
                  const style = statutStyles[or.statut];
                  return (
                    <Link
                      key={or.id}
                      href={`/ordres/${or.id}`}
                      className="group flex items-center gap-3 py-3 transition-colors first:pt-0 hover:bg-muted/40"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Car className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium group-hover:text-primary">
                          {or.numeroOR} — {or.vehicle.marque} {or.vehicle.modele}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {or.vehicle.matricule} · {or.vehicle.client.nom}
                        </p>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="text-xs text-muted-foreground">
                          {new Date(or.createdAt).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                      <Badge variant="outline" className={style.classe}>
                        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${style.point}`} />
                        {style.label}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Actions rapides */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {ACTIONS_RAPIDES.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <action.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{action.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {action.description}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Repères atelier */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Repères atelier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Main-d’œuvre</span>
                <span className="font-semibold tabular-nums">10 000 FCFA / h</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Sections</span>
                <span className="font-semibold">Tôlerie · Soudure · Électricité · PL · VL</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Revenus cumulés</span>
                <span className="font-semibold tabular-nums">
                  {stats.revenusTotal.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Utilisateurs</span>
                <Link href="/utilisateurs" className="inline-flex items-center gap-1 font-medium text-primary">
                  <Users className="h-3.5 w-3.5" />
                  Gérer
                </Link>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Caisse & factures</span>
                <Link href="/factures" className="inline-flex items-center gap-1 font-medium text-primary">
                  <Wallet className="h-3.5 w-3.5" />
                  Ouvrir
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
