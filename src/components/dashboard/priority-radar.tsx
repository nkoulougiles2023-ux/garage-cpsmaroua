import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  PackageCheck,
  ReceiptText,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatDateCourte, formaterFcfa } from "./dashboard-utils";

type ProchaineEcheance = {
  numeroFacture: string;
  montantRestant: number;
  dateEcheance: string | null;
  numeroOR: string;
};

type LignePriorite = {
  href: string;
  icone: React.ComponentType<{ className?: string }>;
  titre: string;
  detail: string;
  ton: "urgent" | "attention" | "ok";
  action: string;
};

export function PriorityRadar({
  ordresEnAttente,
  dossiersBonCommande,
  impayes,
  prochaineEcheance,
  picklistsAValider,
  stockAlertes,
  piecesEnStock,
  stockRuptures,
}: {
  ordresEnAttente: number;
  dossiersBonCommande: number;
  impayes: { montant: number; count: number };
  prochaineEcheance: ProchaineEcheance | null;
  picklistsAValider: number;
  stockAlertes: number;
  piecesEnStock: number;
  stockRuptures: number;
}) {
  const lignes: LignePriorite[] = [
    {
      href: "/ordres",
      icone: ClipboardList,
      titre: `${ordresEnAttente} dossier${ordresEnAttente > 1 ? "s" : ""} en attente`,
      detail:
        ordresEnAttente > 0
          ? "À prendre en charge pour lancer l’atelier."
          : "Aucun dossier en attente de prise en charge.",
      ton: ordresEnAttente > 0 ? "urgent" : "ok",
      action: "Ouvrir les OR",
    },
    {
      href: "/dossiers",
      icone: FileCheck2,
      titre: `${dossiersBonCommande} dossier${dossiersBonCommande > 1 ? "s" : ""} en bon de commande`,
      detail:
        dossiersBonCommande > 0
          ? "Commande client à confirmer pour avancer."
          : "Aucun dossier bloqué à cette étape.",
      ton: dossiersBonCommande > 0 ? "attention" : "ok",
      action: "Voir le flux",
    },
    {
      href: "/factures",
      icone: ReceiptText,
      titre: `${impayes.count} facture${impayes.count > 1 ? "s" : ""} à encaisser`,
      detail:
        impayes.montant > 0
          ? `${formaterFcfa(impayes.montant)}${
              prochaineEcheance?.dateEcheance
                ? ` · échéance ${formatDateCourte(prochaineEcheance.dateEcheance)}`
                : ""
            }`
          : "Toutes les factures sont réglées.",
      ton: impayes.montant > 0 ? "urgent" : "ok",
      action: "Voir les factures",
    },
    {
      href: "/picklists",
      icone: ClipboardCheck,
      titre:
        picklistsAValider > 0
          ? `${picklistsAValider} picklist${picklistsAValider > 1 ? "s" : ""} à valider`
          : "Picklists à jour",
      detail:
        picklistsAValider > 0
          ? "Approbation ou signature en attente."
          : "Aucune validation en attente.",
      ton: picklistsAValider > 0 ? "attention" : "ok",
      action: "Ouvrir les picklists",
    },
    {
      href: "/magasin",
      icone: PackageCheck,
      titre:
        stockAlertes > 0
          ? `${stockAlertes} référence${stockAlertes > 1 ? "s" : ""} sous le seuil`
          : stockRuptures > 0
            ? `${stockRuptures} rupture${stockRuptures > 1 ? "s" : ""} de stock`
            : "Stock serein",
      detail: `${piecesEnStock} référence${piecesEnStock > 1 ? "s" : ""} disponible${
        piecesEnStock > 1 ? "s" : ""
      } · ${stockRuptures} rupture${stockRuptures > 1 ? "s" : ""}.`,
      ton: stockAlertes + stockRuptures > 0 ? "attention" : "ok",
      action: "Ouvrir le magasin",
    },
  ];

  const prioritaires = lignes.filter((ligne) => ligne.ton !== "ok").length;

  return (
    <Card className="h-full overflow-hidden">
      <div className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight">À traiter maintenant</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Les points qui attendent une décision ou un geste.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
              prioritaires > 0
                ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                : "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                prioritaires > 0 ? "bg-amber-500" : "bg-emerald-600"
              }`}
              aria-hidden="true"
            />
            {prioritaires > 0
              ? `${prioritaires} priorité${prioritaires > 1 ? "s" : ""}`
              : "Tout est fluide"}
          </span>
        </div>

        <div className="mt-4 flex-1 divide-y divide-border/55">
          {lignes.map((ligne) => {
            const Icone = ligne.icone;
            const ok = ligne.ton === "ok";
            return (
              <Link
                key={ligne.href}
                href={ligne.href}
                className="group flex items-start gap-3 rounded-xl px-1.5 py-3 transition-colors first:pt-1 hover:bg-muted/45"
              >
                <span
                  className={`mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-[10px] border ${
                    ok
                      ? "border-primary/15 bg-primary/[0.07] text-primary"
                      : ligne.ton === "urgent"
                        ? "border-amber-500/25 bg-amber-500/[0.09] text-amber-700 dark:text-amber-300"
                        : "border-border/80 bg-muted/50 text-muted-foreground"
                  }`}
                  aria-hidden="true"
                >
                  {ok ? <CheckCircle2 className="h-4 w-4" /> : <Icone className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block">
                    <span
                      className={`text-[12.5px] font-semibold leading-snug ${
                        ok ? "text-foreground/80" : "text-foreground"
                      }`}
                    >
                      {ligne.titre}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                    {ligne.detail}
                  </span>
                </span>
                <ArrowUpRight
                  className="mt-1.5 h-3.5 w-3.5 flex-none text-muted-foreground/60 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-[10.5px] text-muted-foreground">
          <span>Cliquer une ligne ouvre la file concernée.</span>
          <Link
            href="/rapports"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            Rapports
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
