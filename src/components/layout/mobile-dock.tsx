"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import {
  Bell,
  Building2,
  ClipboardList,
  Gauge,
  House,
  Package,
  Plus,
} from "lucide-react";
import type { PermissionsEffectives } from "@/lib/permissions";

type DockAction = {
  href: string;
  label: string;
  icon: React.ElementType;
};

/**
 * Navigation mobile de l'application interne : barre de verre flottante,
 * encoche courbe autour du bouton central, pastille active et point glissant.
 * Masquée à partir de md (la sidebar reprend la main).
 */
export function MobileDock({
  role,
  permissions,
  notificationCount,
}: {
  role: string;
  permissions?: PermissionsEffectives;
  notificationCount: number;
}) {
  const pathname = usePathname() ?? "";
  if (role === "CLIENT") return null;

  const peut = (href: string) => permissions?.pages?.[href] !== false;

  const home: DockAction =
    role === "RECEPTIONNISTE"
      ? { href: "/reception/dashboard", label: "Accueil", icon: House }
      : role === "MAGASINIER"
        ? { href: "/magasin/dashboard", label: "Accueil", icon: House }
        : role === "CONTROLEUR"
          ? { href: "/controleur", label: "Accueil", icon: Gauge }
          : { href: "/dashboard", label: "Accueil", icon: House };

  const dossiers: DockAction = {
    href: "/dossiers",
    label: "Dossiers",
    icon: ClipboardList,
  };

  const second: DockAction =
    role === "MAGASINIER"
      ? { href: "/magasin", label: "Stock", icon: Package }
      : { href: "/clients", label: "Clients", icon: Building2 };

  const center: DockAction =
    role === "ADMIN" || role === "RECEPTIONNISTE"
      ? { href: "/dossiers/nouveau", label: "Nouvelle fiche", icon: Plus }
      : role === "CONTROLEUR"
        ? { href: "/picklists/nouveau", label: "Nouveau picklist", icon: Plus }
        : { href: "/picklists", label: "Livraisons", icon: Package };

  const centerPrefix =
    role === "ADMIN" || role === "RECEPTIONNISTE"
      ? "/dossiers/nouveau"
      : role === "CONTROLEUR"
        ? "/picklists"
        : "/picklists";

  let activeIndex = -1;
  if (pathname === home.href) activeIndex = 0;
  else if (pathname === center.href || pathname.startsWith(centerPrefix)) activeIndex = 2;
  else if (
    pathname === dossiers.href ||
    pathname.startsWith(`${dossiers.href}/`) ||
    pathname === "/ordres" ||
    pathname.startsWith("/ordres/")
  ) {
    activeIndex = 1;
  } else if (pathname === second.href || pathname.startsWith(`${second.href}/`)) activeIndex = 3;
  else if (pathname.startsWith("/picklists")) activeIndex = 1;

  const showDossiers = peut(dossiers.href);
  const showSecond = peut(second.href);
  const showCenter = peut(center.href);
  const badge = notificationCount > 9 ? "9+" : String(notificationCount);

  const openAlerts = () => {
    window.dispatchEvent(new CustomEvent("cps:open-notifications"));
  };

  const dotStyle = {
    "--active-index": activeIndex < 0 ? 0 : activeIndex,
    "--pill-opacity": activeIndex === 0 || activeIndex === 1 || activeIndex === 3 ? 1 : 0,
    "--dot-opacity": activeIndex >= 0 ? 1 : 0,
  } as CSSProperties;

  return (
    <nav className="mobile-dock md:hidden" aria-label="Navigation mobile" style={dotStyle}>
      <div className="mobile-dock__bar">
        <div className="mobile-dock__grid">
          <span className="mobile-dock__pill" aria-hidden="true" />
          <Link
            href={home.href}
            className={`dock-item ${activeIndex === 0 ? "dock-item--active" : ""}`}
            aria-current={activeIndex === 0 ? "page" : undefined}
          >
            <span className="dock-item__icon"><home.icon className="h-5 w-5" /></span>
            <span>{home.label}</span>
          </Link>

          {showDossiers ? (
            <Link
              href={dossiers.href}
              className={`dock-item ${activeIndex === 1 ? "dock-item--active" : ""}`}
              aria-current={activeIndex === 1 ? "page" : undefined}
            >
              <span className="dock-item__icon"><dossiers.icon className="h-5 w-5" /></span>
              <span>{dossiers.label}</span>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}

          {showCenter ? (
            <Link href={center.href} className="dock-center" aria-label={center.label}>
              <span className="dock-center__button">
                <center.icon className="h-6 w-6" strokeWidth={2.4} />
              </span>
              <span className="dock-center__label" aria-hidden="true">{center.label}</span>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}

          {showSecond ? (
            <Link
              href={second.href}
              className={`dock-item ${activeIndex === 3 ? "dock-item--active" : ""}`}
              aria-current={activeIndex === 3 ? "page" : undefined}
            >
              <span className="dock-item__icon"><second.icon className="h-5 w-5" /></span>
              <span>{second.label}</span>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}

          <button
            type="button"
            onClick={openAlerts}
            className="dock-item dock-alert"
            aria-label={
              notificationCount > 0
                ? `Alertes, ${notificationCount} notification${notificationCount > 1 ? "s" : ""} non lue${notificationCount > 1 ? "s" : ""}`
                : "Alertes"
            }
          >
            <span className="dock-item__icon"><Bell className="h-5 w-5" /></span>
            <span>Alertes</span>
            {notificationCount > 0 ? (
              <span key={notificationCount} className="dock-badge badge-count" aria-hidden="true">
                {badge}
              </span>
            ) : null}
          </button>
          <span className="mobile-dock__dot" aria-hidden="true" />
        </div>
      </div>
    </nav>
  );
}
