"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { NotificationBell } from "./notification-bell";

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

  const roleLabels: Record<string, string> = {
    ADMIN: "Administrateur",
    CONTROLEUR: "Contrôleur",
    RECEPTIONNISTE: "Réceptionniste",
    MAGASINIER: "Magasinier",
    CLIENT: "Client",
  };

  return (
    <header className="border-b bg-card">
      {/* Bandeau de marque */}
      <div className="flex w-full items-center gap-3 border-b bg-white px-4 py-2 md:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cps-logo-round.webp"
          alt="Logo Centre Polytechnique du Sahel — Garages CPS Maroua"
          className="h-11 w-11 shrink-0 object-contain"
        />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-bold text-green-900 sm:text-base">
            GARAGES CPS MAROUA
          </p>
          <p className="truncate text-[10px] font-medium tracking-wide text-muted-foreground uppercase sm:text-xs">
            Centre Polytechnique du Sahel — Maroua
          </p>
        </div>
      </div>
      {/* Controls bar */}
      <div className="flex h-12 items-center justify-between px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onToggleSidebar}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="hidden md:block" />
        <div className="flex items-center gap-4">
          <NotificationBell initialCount={notificationCount} />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <div className="text-right">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-muted-foreground">{roleLabels[role] ?? role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => signOut()}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
