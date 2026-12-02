"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, ShoppingBag } from "lucide-react";
import { GARAGE } from "@/lib/boutique/config";

const PAGES_SANS_DOCK = ["/connexion", "/inscription", "/mot-de-passe-oublie"];

export function GlassDock() {
  const chemin = usePathname() ?? "/";
  if (PAGES_SANS_DOCK.some((page) => chemin.startsWith(page))) return null;

  return (
    <nav className="glass-dock" aria-label="Actions rapides">
      <a href={GARAGE.telHref} className="glass-dock-item">
        <Phone size={19} strokeWidth={1.8} aria-hidden="true" />
        <span>Appeler</span>
      </a>
      <Link href="/#devis" className="glass-dock-item is-primary">
        <MessageCircle size={19} strokeWidth={1.9} aria-hidden="true" />
        <span>Devis</span>
      </Link>
      <Link href="/boutique" className="glass-dock-item">
        <ShoppingBag size={19} strokeWidth={1.8} aria-hidden="true" />
        <span>Boutique</span>
      </Link>
    </nav>
  );
}
