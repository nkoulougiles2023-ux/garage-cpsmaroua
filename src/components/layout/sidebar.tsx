"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Car,
  Package,
  FileText,
  CreditCard,
  Users,
  Settings,
  Gauge,
  BarChart3,
  ShoppingCart,
  FileCheck2,
  ReceiptText,
  HandCoins,
  UserCircle,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PermissionsEffectives } from "@/lib/permissions";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
};

const extraNav: NavItem[] = [
  { label: "Dossiers processus", href: "/dossiers", icon: ClipboardList },
  { label: "Clients & historique", href: "/clients", icon: Building2 },
  { label: "Picklists", href: "/picklists", icon: FileText },
  { label: "Clients & historique", href: "/clients", icon: Building2 },
  { label: "Véhicules", href: "/vehicules", icon: Car },
  { label: "Factures", href: "/factures", icon: FileText },
  { label: "Paiements", href: "/paiements", icon: CreditCard },
  { label: "Recouvrement", href: "/creances", icon: HandCoins },
  { label: "Modèles de facturation", href: "/facturation-modeles", icon: ReceiptText },
  { label: "Bons de commande", href: "/bons-commande", icon: FileCheck2 },
  { label: "Rapports", href: "/rapports", icon: BarChart3 },
  { label: "Panneau de contrôle", href: "/controleur", icon: Gauge },
  { label: "Tableau de bord réception", href: "/reception/dashboard", icon: LayoutDashboard },
  { label: "Fiche de renseignement", href: "/dossiers/nouveau", icon: Car },
  { label: "Tableau de bord réception", href: "/reception/dashboard", icon: LayoutDashboard },
  { label: "Tableau de bord magasin", href: "/magasin/dashboard", icon: LayoutDashboard },
  { label: "Inventaire", href: "/magasin", icon: Package },
  { label: "Entrée de stock", href: "/magasin/entree", icon: Package },
  { label: "Mouvements de stock", href: "/magasin/mouvements", icon: BarChart3 },
  { label: "Alertes stock", href: "/magasin/alertes", icon: Package },
  { label: "Commandes boutique", href: "/commandes-boutique", icon: ShoppingCart },
];

const navByRole: Record<string, NavItem[]> = {
  ADMIN: [
    { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
    { label: "Fiche de renseignement", href: "/dossiers/nouveau", icon: Car },
    { label: "Dossiers processus", href: "/dossiers", icon: ClipboardList },
    { label: "Clients & historique", href: "/clients", icon: Building2 },
    { label: "Ordres de réparation", href: "/ordres", icon: ClipboardList },
    { label: "Véhicules", href: "/vehicules", icon: Car },
    { label: "Magasin", href: "/magasin", icon: Package },
    { label: "Picklists", href: "/picklists", icon: FileText },
    { label: "Boutique en ligne", href: "/commandes-boutique", icon: ShoppingCart },
    { label: "Bons de commande", href: "/bons-commande", icon: FileCheck2 },
    { label: "Modèles de facturation", href: "/facturation-modeles", icon: ReceiptText },
    { label: "Recouvrement (créances)", href: "/creances", icon: HandCoins },
    { label: "Factures", href: "/factures", icon: FileText },
    { label: "Paiements", href: "/paiements", icon: CreditCard },
    { label: "Rapports", href: "/rapports", icon: BarChart3 },
    { label: "Utilisateurs", href: "/utilisateurs", icon: Users },
    { label: "Paramètres", href: "/parametres", icon: Settings },
  ],
  CONTROLEUR: [
    { label: "Panneau de commandes", href: "/controleur", icon: Gauge },
    { label: "Dossiers processus", href: "/dossiers", icon: ClipboardList },
    { label: "Clients & historique", href: "/clients", icon: Building2 },
    { label: "Ordres de réparation", href: "/ordres", icon: ClipboardList },
    { label: "Picklists", href: "/picklists", icon: FileText },
    { label: "Bons de commande", href: "/bons-commande", icon: FileCheck2 },
    { label: "Modèles de facturation", href: "/facturation-modeles", icon: ReceiptText },
    { label: "Recouvrement (créances)", href: "/creances", icon: HandCoins },
    { label: "Paiements", href: "/paiements", icon: CreditCard },
    { label: "Factures", href: "/factures", icon: FileText },
  ],
  RECEPTIONNISTE: [
    { label: "Tableau de bord", href: "/reception/dashboard", icon: LayoutDashboard },
    { label: "Fiche de renseignement", href: "/dossiers/nouveau", icon: Car },
    { label: "Dossiers processus", href: "/dossiers", icon: ClipboardList },
    { label: "Clients & historique", href: "/clients", icon: Building2 },
    { label: "Ordres de réparation", href: "/ordres", icon: ClipboardList },
    { label: "Picklists", href: "/picklists", icon: FileText },
    { label: "Bons de commande", href: "/bons-commande", icon: FileCheck2 },
  ],
  MAGASINIER: [
    { label: "Tableau de bord", href: "/magasin/dashboard", icon: LayoutDashboard },
    { label: "Dossiers processus", href: "/dossiers", icon: ClipboardList },
    { label: "Inventaire", href: "/magasin", icon: Package },
    { label: "Entrée de stock", href: "/magasin/entree", icon: Package },
    { label: "Picklists à livrer", href: "/picklists", icon: FileText },
    { label: "Mouvements de stock", href: "/magasin/mouvements", icon: BarChart3 },
    { label: "Alertes stock bas", href: "/magasin/alertes", icon: Package },
    { label: "Boutique en ligne", href: "/commandes-boutique", icon: ShoppingCart },
  ],
  CLIENT: [
    { label: "Mes réparations", href: "/mes-reparations", icon: Car },
    { label: "Mes factures", href: "/mes-factures", icon: FileText },
  ],
};

export function Sidebar({
  role,
  permissions,
}: {
  role: string;
  permissions?: PermissionsEffectives;
}) {
  const pathname = usePathname();
  const base = navByRole[role] ?? [];
  const baseAutorisee = permissions
    ? base.filter((item) => permissions.pages[item.href] !== false)
    : base;

  // Un administrateur garde sa navigation de référence ; les employés voient
  // en plus les pages que l’administrateur leur a explicitement accordées.
  const extras =
    permissions && role !== "ADMIN" && role !== "CLIENT"
      ? extraNav.filter(
          (item) =>
            permissions.pages[item.href] === true &&
            !baseAutorisee.some((baseItem) => baseItem.href === item.href)
        )
      : [];

  const items = [
    ...baseAutorisee,
    ...extras,
    { label: "Mon compte", href: "/mon-compte", icon: UserCircle },
  ];
  const activeHref = items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <aside className="app-sidebar hidden md:flex md:w-64 md:flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border bg-white px-3 dark:bg-sidebar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cps-logo-round.webp"
          alt="Logo Centre Polytechnique du Sahel — Garages CPS Maroua"
          className="h-10 w-10 shrink-0 object-contain"
        />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-bold text-green-900 dark:text-sidebar-foreground">GARAGES CPS</p>
          <p className="truncate text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Polytechnique du Sahel
          </p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => {
          const isActive = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              {isActive && (
                <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-[var(--signal)]" />
              )}
              <item.icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-sidebar-primary"
                    : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
