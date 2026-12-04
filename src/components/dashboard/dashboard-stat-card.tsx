"use client";

import { Car, ClipboardList, Package, CreditCard, type LucideIcon } from "lucide-react";
import { StatCard, type StatAccent } from "@/components/admin-dashboard-cards";

const ICONS: Record<string, LucideIcon> = {
  vehicules: Car,
  ordres: ClipboardList,
  pieces: Package,
  caisse: CreditCard,
};

export function DashboardStatCard({
  icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: keyof typeof ICONS;
  label: string;
  value: string | number;
  hint?: string;
  accent?: StatAccent;
}) {
  return (
    <StatCard
      icon={ICONS[icon]}
      label={label}
      value={value}
      hint={hint}
      accent={accent}
      compact
      className="h-full"
    />
  );
}
