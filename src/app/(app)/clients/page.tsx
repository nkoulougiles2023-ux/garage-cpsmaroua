import Link from "next/link";
import { Building2, Search, Wallet, FileText, Car, ArrowRight, PhoneOff } from "lucide-react";
import { getClientsBase } from "@/lib/actions/clients-base";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  PARTICULIER: "Particulier",
  ENTREPRISE: "Entreprise",
  ONG: "ONG / organisation",
  ADMINISTRATION: "Administration",
};

const FORMULE_LABELS: Record<string, string> = {
  STANDARD: "Standard (NET = HT)",
  IR_NET: "Retenue IR sur HT",
  TTC_AIR: "TTC → AIR → HT",
  TVA_IR: "TVA + IR",
  TVA_AIR_NET: "TVA + AIR",
  HT_SERVICES: "HT + services rendus",
};

function fcfa(n: number) {
  return `${Math.round(n).toLocaleString("fr-FR")} FCFA`;
}

export default async function ClientsBasePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const clients = await getClientsBase(q);
  const caTotal = clients.reduce((s, c) => s + c.caTotal, 0);
  const nbFactures = clients.reduce((s, c) => s + c.nbFactures, 0);
  const nbVehicules = clients.reduce((s, c) => s + c.nbVehicules, 0);
  const nbProformas = clients.reduce((s, c) => s + (c.informationsBase?.proformas ?? 0), 0);
  const tarifs = await db.tarifReference.findMany({ orderBy: [{ categorie: "asc" }, { designation: "asc" }] });

  return (
    <div className="space-y-6">
      <div className="relative isolate overflow-hidden rounded-[1.6rem] px-1 py-3 sm:px-3">
        <div className="morph-blob morph-blob--sage" aria-hidden="true" />
        <div className="morph-blob morph-blob--sun" aria-hidden="true" />
        <div className="relative z-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Archive BASE · factures 2024–2026
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold">
            <Building2 className="h-6 w-6" /> Clients & historique
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Répertoire importé du dossier BASE : {clients.length} client(s), leurs véhicules, leurs
            habitudes de facturation et {nbFactures} factures historiques. Les montants sont ceux des
            factures sources, hors circuit comptable courant.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4"><Wallet className="h-8 w-8 text-emerald-700" /><div><p className="text-xs text-muted-foreground">CA archivé <span className="emoji-bounce" aria-hidden="true">✨</span></p><p className="text-xl font-bold">{fcfa(caTotal)}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><FileText className="h-8 w-8 text-blue-700" /><div><p className="text-xs text-muted-foreground">Factures uniques</p><p className="text-xl font-bold">{nbFactures}</p><p className="text-[11px] text-muted-foreground">dont {nbProformas} proformas</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Building2 className="h-8 w-8 text-amber-700" /><div><p className="text-xs text-muted-foreground">Clients</p><p className="text-xl font-bold">{clients.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Car className="h-8 w-8 text-purple-700" /><div><p className="text-xs text-muted-foreground">Véhicules</p><p className="text-xl font-bold">{nbVehicules}</p></div></CardContent></Card>
      </div>

      <form className="flex flex-wrap gap-2" action="/clients">
        <div className="relative min-w-[260px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q ?? ""} placeholder="Rechercher un client, un téléphone, une adresse…" className="pl-9" />
        </div>
        <Button type="submit" className="neon-cta">Rechercher</Button>
        {q ? <Button variant="outline" nativeButton={false} render={<Link href="/clients" />}>Effacer</Button> : null}
      </form>

      {clients.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">Aucun client chargé.</CardContent></Card>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="p-3">Client</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-right">Factures</th>
                <th className="p-3 text-right">CA archivé</th>
                <th className="p-3">Profil de facturation</th>
                <th className="p-3">Dernière facture</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-t hover:bg-muted/30">
                  <td className="p-3">
                    <Link href={`/clients/${c.id}`} className="font-semibold hover:underline">{c.nom}</Link>
                    <p className="text-xs text-muted-foreground">
                      {c.telephone.startsWith("NR-") ? <span className="inline-flex items-center gap-1"><PhoneOff className="h-3 w-3" /> Téléphone à confirmer</span> : c.telephone}
                    </p>
                  </td>
                  <td className="p-3"><Badge variant="outline">{TYPE_LABELS[c.typeClient] ?? c.typeClient}</Badge></td>
                  <td className="p-3 text-right font-medium">{c.nbFactures}</td>
                  <td className="p-3 text-right font-semibold">{fcfa(c.caTotal)}</td>
                  <td className="p-3 text-xs">
                    <p>{c.modeleFacture === "PROFORMA" ? "Proforma" : "Facture"} · {FORMULE_LABELS[c.formuleFacturation ?? "STANDARD"] ?? c.formuleFacturation}</p>
                    <p className="text-muted-foreground">{c.prefixeFacture ? `Préfixe ${c.prefixeFacture}` : "Sans préfixe"}{c.tvaPourcent ? ` · TVA ${c.tvaPourcent}%` : ""}{c.retenuePourcent ? ` · ${c.libelleRetenue ?? "Retenue"} ${c.retenuePourcent}%` : ""}</p>
                  </td>
                  <td className="p-3 text-xs">{c.derniereFacture ? new Date(c.derniereFacture).toLocaleDateString("fr-FR") : "—"}</td>
                  <td className="p-3"><Button size="sm" variant="ghost" nativeButton={false} render={<Link href={`/clients/${c.id}`} />}>Voir <ArrowRight className="ml-1 h-4 w-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tarifs.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tarifs de référence issus de l’archive (FINANCIER.docx)</CardTitle>
            <p className="text-xs text-muted-foreground">
              Grille de référence pour les forfaits d’entretien et les pièces courantes. À valider avant utilisation
              dans un devis : les prix et références sont repris tels quels du document source.
            </p>
          </CardHeader>
          <CardContent>
            <details open>
              <summary className="cursor-pointer text-sm font-medium">Afficher les {tarifs.length} tarifs</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[600px] text-sm">
                  <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr><th className="p-2">Catégorie</th><th className="p-2">Désignation</th><th className="p-2">Référence</th><th className="p-2 text-right">Prix unitaire</th></tr>
                  </thead>
                  <tbody>
                    {tarifs.map((t) => (
                      <tr key={t.id} className="border-t">
                        <td className="p-2 text-xs text-muted-foreground">{t.categorie}</td>
                        <td className="p-2">{t.designation}</td>
                        <td className="p-2 font-mono text-xs">{t.reference || "—"}</td>
                        <td className="p-2 text-right font-medium">{t.prixUnitaire.toLocaleString("fr-FR")} FCFA</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
