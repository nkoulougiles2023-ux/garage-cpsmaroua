"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Bell, LogOut, Menu, Moon, Plus, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { NotificationBell } from "./notification-bell";

const TITRES: [string, string][] = [
  ["/facturation-modeles", "Modèles de facturation"],
  ["/commandes-boutique", "Boutique en ligne"],
  ["/dossiers/nouveau", "Fiche de renseignement"],
  ["/dossiers", "Dossiers processus"],
  ["/reception/nouveau", "Nouvelle réception"],
  ["/reception/dashboard", "Tableau de bord réception"],
  ["/magasin/dashboard", "Tableau de bord magasin"],
  ["/magasin/mouvements", "Mouvements de stock"],
  ["/magasin/entree", "Entrée de stock"],
  ["/magasin/alertes", "Alertes stock"],
  ["/magasin", "Inventaire magasin"],
  ["/bons-commande", "Bons de commande"],
  ["/factures", "Factures"],
  ["/creances", "Recouvrement"],
  ["/commandes-boutique", "Commandes boutique"],
  ["/picklists", "Picklists"],
  ["/paiements", "Paiements"],
  ["/rapports", "Rapports"],
  ["/utilisateurs", "Utilisateurs"],
  ["/parametres", "Paramètres"],
  ["/vehicules", "Véhicules"],
  ["/ordres", "Ordres de réparation"],
  ["/controleur", "Panneau de commandes"],
  ["/mes-reparations", "Mes réparations"],
  ["/mes-factures", "Mes factures"],
  ["/mon-compte", "Mon compte"],
  ["/dashboard", "Tableau de bord"],
];

function titreDe(pathname: string) {
  for (const [prefixe, titre] of TITRES) {
    if (pathname === prefixe || pathname.startsWith(`${prefixe}/`)) return titre;
  }
  return "Garages CPS Maroua";
}

export function Header({
  userName,
  role,
  onToggleSidebar,
  notificationCount,
}: {
  userName: string;
  role: string;
  onToggleSidebar: () => void;
  notificationCount: number;
}) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();

  const roleLabels: Record<string, string> = {
    ADMIN: "Administrateur",
    CONTROLEUR: "Contrôleur",
    RECEPTIONNISTE: "Réceptionniste",
    MAGASINIER: "Magasinier",
    CLIENT: "Client",
  };

  const initiales = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase() ?? "")
    .join("");

  const peutReceptionner = role === "ADMIN" || role === "RECEPTIONNISTE";

  return (
    <header className="app-topbar sticky top-0 z-30 border-b">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden has-label-reveal"
          data-tip="Menu"
          onClick={onToggleSidebar}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Ouvrir le menu</span>
        </Button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cps-logo-round.webp"
          alt="Garages CPS Maroua"
          className="h-8 w-8 shrink-0 object-contain md:hidden"
        />

        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Garages CPS Maroua
          </p>
          <h2 className="truncate text-[15px] font-semibold leading-tight">
            {titreDe(pathname)}
          </h2>
        </div>

        <div className="ml-auto flex items-center gap-1">
          {peutReceptionner && (
            <Button
              nativeButton={false}
              size="sm"
              className="neon-cta mr-1 hidden sm:inline-flex"
              render={<Link href="/dossiers/nouveau" />}
            >
              <Plus className="mr-1 h-4 w-4" />
              Réception
            </Button>
          )}
          <NotificationBell initialCount={notificationCount} />
          <Button
            variant="ghost"
            size="icon"
            className="has-label-reveal"
            data-tip="Changer de thème"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="sr-only">Changer de thème</span>
          </Button>
          <div className="mx-1 hidden h-8 w-px bg-border sm:block" />
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {initiales || <Bell className="h-4 w-4" />}
            </span>
            <div className="leading-tight">
              <p className="max-w-[140px] truncate text-sm font-medium">{userName}</p>
              <p className="text-[11px] text-muted-foreground">
                {roleLabels[role] ?? role}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="has-label-reveal"
            data-tip="Se déconnecter"
            onClick={() => signOut()}
            title="Se déconnecter"
          >
            <LogOut className="h-4 w-4" />
            <span className="sr-only">Se déconnecter</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
