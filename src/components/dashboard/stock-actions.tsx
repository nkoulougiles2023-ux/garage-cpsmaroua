import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileCheck2,
  HandCoins,
  Plus,
  ReceiptText,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { formaterFcfa } from "./dashboard-utils";

type PieceStock = {
  id: string;
  designation: string;
  quantite: number;
  seuil: number;
  categorie: string | null;
};

export function StockPanel({
  pieces,
  piecesEnStock,
  stockUnites,
  stockRuptures,
  stockAlertes,
}: {
  pieces: PieceStock[];
  piecesEnStock: number;
  stockUnites: number;
  stockRuptures: number;
  stockAlertes: number;
}) {
  const maxQuantite = Math.max(...pieces.map((piece) => piece.quantite), 1);
  const topPieces = pieces.slice(0, 3);
  const enAlerte = stockAlertes + stockRuptures;

  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-semibold tracking-tight">Stock atelier</h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${
                  enAlerte > 0
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                    : "border-primary/20 bg-primary/[0.07] text-primary"
                }`}
              >
                {enAlerte > 0 ? (
                  <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                )}
                {enAlerte > 0 ? `${enAlerte} alerte${enAlerte > 1 ? "s" : ""}` : "Stock serein"}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Disponibilité des références pour l’atelier.
            </p>
          </div>
          <Link
            href="/magasin"
            className="inline-flex items-center gap-1 text-[10.5px] font-medium text-primary hover:underline"
          >
            Ouvrir
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 flex items-stretch gap-0 rounded-xl border border-border/70 bg-muted/25 px-1 py-2.5">
          <div className="flex-1 px-2">
            <p className="text-[18px] font-semibold leading-none tabular-nums">{piecesEnStock}</p>
            <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Références
            </p>
          </div>
          <span className="w-px self-stretch bg-border/70" aria-hidden="true" />
          <div className="flex-1 px-2">
            <p className="text-[18px] font-semibold leading-none tabular-nums">{stockUnites}</p>
            <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Unités
            </p>
          </div>
          <span className="w-px self-stretch bg-border/70" aria-hidden="true" />
          <div className="flex-1 px-2">
            <p
              className={`text-[18px] font-semibold leading-none tabular-nums ${
                stockRuptures > 0 ? "text-destructive" : ""
              }`}
            >
              {stockRuptures}
            </p>
            <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Rupture{stockRuptures > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div
          className="stock-field mt-4"
          role="img"
          aria-label={`Champ de stock : ${pieces.length} références, ${stockUnites} unités, ${stockRuptures} rupture${stockRuptures > 1 ? "s" : ""}.`}
        >
          {pieces.map((piece) => {
            const estRupture = piece.quantite <= 0;
            const estBas = !estRupture && piece.quantite <= piece.seuil;
            const hauteur = estRupture
              ? 6
              : Math.max(14, Math.round((piece.quantite / maxQuantite) * 100));
            return (
              <span
                key={piece.id}
                className={estRupture ? "is-out" : estBas ? "is-low" : ""}
                style={{ height: `${hauteur}%` }}
                title={`${piece.designation} — ${piece.quantite} unité${piece.quantite > 1 ? "s" : ""}`}
                aria-hidden="true"
              />
            );
          })}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Chaque barre = une référence · hauteur = unités en stock.
        </p>

        {topPieces.length > 0 ? (
          <div className="mt-3 space-y-1 border-t border-border/55 pt-3">
            {topPieces.map((piece) => (
              <div key={piece.id} className="flex items-baseline justify-between gap-3 text-[10.5px]">
                <span className="truncate text-muted-foreground">{piece.designation}</span>
                <span className="flex-none font-mono tabular-nums text-foreground">
                  {piece.quantite}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export function QuickActions({
  bonsActifs,
  impayes,
}: {
  bonsActifs: number;
  impayes: { montant: number; count: number };
}) {
  const actions = [
    {
      href: "/dossiers/nouveau",
      label: "Nouvelle fiche",
      meta: "Réception, véhicule, pannes",
      icon: Plus,
      accent: true,
    },
    {
      href: "/bons-commande",
      label: "Bons de commande",
      meta: bonsActifs > 0 ? `${bonsActifs} reçu${bonsActifs > 1 ? "s" : ""}` : "Aucun bon reçu",
      icon: FileCheck2,
      accent: false,
    },
    {
      href: "/creances",
      label: "Recouvrement",
      meta:
        impayes.montant > 0
          ? `${formaterFcfa(impayes.montant)} à suivre`
          : "Aucun impayé",
      icon: HandCoins,
      accent: false,
    },
    {
      href: "/facturation-modeles",
      label: "Modèles de facturation",
      meta: "TVA, AIR / IR, par société",
      icon: ReceiptText,
      accent: false,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-semibold tracking-tight">Raccourcis</h2>
          <span className="text-[10px] text-muted-foreground">Accès direct</span>
        </div>
        <div className="mt-3 space-y-0.5">
          {actions.map((action) => {
            const Icone = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={`group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors ${
                  action.accent ? "bg-primary/[0.07] hover:bg-primary/[0.12]" : "hover:bg-muted/50"
                }`}
              >
                <span
                  className={`grid h-8 w-8 flex-none place-items-center rounded-[10px] border ${
                    action.accent
                      ? "border-primary/25 bg-primary text-primary-foreground"
                      : "border-border/80 bg-card/60 text-muted-foreground"
                  }`}
                  aria-hidden="true"
                >
                  <Icone className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold leading-tight">
                    {action.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                    {action.meta}
                  </span>
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 flex-none text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
