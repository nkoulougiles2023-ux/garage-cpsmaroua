import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, Car, FileText, PhoneOff } from "lucide-react";
import { getClientBaseById } from "@/lib/actions/clients-base";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

function fcfa(n: number) { return `${Math.round(n).toLocaleString("fr-FR")} FCFA`; }

const TYPE_LABELS: Record<string, string> = {
  PARTICULIER: "Particulier", ENTREPRISE: "Entreprise", ONG: "ONG / organisation", ADMINISTRATION: "Administration",
};
const FORMULE_LABELS: Record<string, string> = {
  STANDARD: "Standard — NET = HT", IR_NET: "Retenue IR/AIR sur HT", TTC_AIR: "TTC → AIR → HT",
  TVA_IR: "TVA + IR", TVA_AIR_NET: "TVA + AIR", HT_SERVICES: "HT + services rendus",
};

export default async function ClientBaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClientBaseById(id);
  if (!client) notFound();

  const info = (client.informationsBase ?? {}) as any;
  const ca = client.archiveFactures.reduce((s, f) => s + f.montant, 0);
  const proformas = client.archiveFactures.filter((f) => f.isProforma).length;
  const dates = client.archiveFactures.map((f) => f.dateFacture).sort((a, b) => a.getTime() - b.getTime());
  const top = (info.topPrestations ?? []) as { designation: string; occurrences: number }[];

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" className="-ml-2 mb-2" nativeButton={false} render={<Link href="/clients" />}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Clients & historique
        </Button>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Fiche client · archive BASE</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold"><Building2 className="h-6 w-6" /> {client.nom}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{TYPE_LABELS[client.typeClient] ?? client.typeClient}</Badge>
          <Badge variant="outline">Archive 2024–2026</Badge>
          {info.telephoneAConfirmer ? <Badge variant="outline" className="border-amber-300 text-amber-800"><PhoneOff className="mr-1 h-3 w-3" /> Téléphone à confirmer</Badge> : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Chiffre d’affaires archivé</p><p className="mt-1 text-xl font-bold">{fcfa(ca)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Factures</p><p className="mt-1 text-xl font-bold">{client.archiveFactures.length}</p><p className="text-xs text-muted-foreground">{proformas} proforma(s)</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Panier moyen</p><p className="mt-1 text-xl font-bold">{fcfa(client.archiveFactures.length ? ca / client.archiveFactures.length : 0)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Période</p><p className="mt-1 text-sm font-semibold">{dates.length ? `${dates[0].toLocaleDateString("fr-FR")} → ${dates[dates.length - 1].toLocaleDateString("fr-FR")}` : "—"}</p></CardContent></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base">Coordonnées & identité</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Téléphone : </span>{client.telephone.startsWith("NR-") ? "À confirmer (absent des factures)" : client.telephone}</p>
            <p><span className="text-muted-foreground">E-mail : </span>{client.email || "—"}</p>
            <p><span className="text-muted-foreground">Adresse : </span>{client.adresse || "—"}</p>
            <p><span className="text-muted-foreground">Véhicules : </span>{client.vehicles.length}</p>
            {client.doitMentions ? <div className="mt-3 whitespace-pre-line rounded-md bg-muted/50 p-3 text-xs">{client.doitMentions}</div> : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Comment nous facturons ce client</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div><p className="text-xs text-muted-foreground">Modèle</p><p className="font-medium">{client.modeleFacture === "PROFORMA" ? "Facture proforma" : "Facture standard"}</p></div>
            <div><p className="text-xs text-muted-foreground">Formule</p><p className="font-medium">{FORMULE_LABELS[client.formuleFacturation ?? "STANDARD"] ?? client.formuleFacturation}</p></div>
            <div><p className="text-xs text-muted-foreground">Numérotation</p><p className="font-mono text-xs">{client.modeleNumero || "Séquence globale"}</p>{client.prefixeFacture ? <p className="text-xs text-muted-foreground">Préfixe {client.prefixeFacture}</p> : null}</div>
            <div><p className="text-xs text-muted-foreground">Taxes</p><p className="font-medium">{client.tvaPourcent ? `TVA ${client.tvaPourcent}%` : "Sans TVA"}{client.retenuePourcent ? ` · ${client.libelleRetenue ?? "Retenue"} ${client.retenuePourcent}%` : " · sans retenue"}</p></div>
            <div><p className="text-xs text-muted-foreground">Paiement</p><p className="font-medium">{client.modePaiement || "—"} {client.delaiPaiement ? `· ${client.delaiPaiement}` : ""}</p></div>
            <div><p className="text-xs text-muted-foreground">Services rendus / détail</p><p className="font-medium">{client.afficherServices ? "Bloc services rendus" : "Facture simple"}{client.attestationServicesFaits ? " · attestation requise" : ""}</p></div>
            {client.garantie ? <div className="sm:col-span-2"><p className="text-xs text-muted-foreground">Garantie</p><p>{client.garantie}</p></div> : null}
            {info.numerosExemples?.length ? <div className="sm:col-span-2"><p className="text-xs text-muted-foreground">Numéros de factures observés</p><p className="font-mono text-xs">{info.numerosExemples.join(" · ")}</p></div> : null}
          </CardContent>
        </Card>
      </div>

      {top.length ? (
        <Card>
          <CardHeader><CardTitle className="text-base">Prestations les plus fréquentes</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {top.map((t) => <Badge key={t.designation} variant="outline">{t.designation} · {t.occurrences}×</Badge>)}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Car className="h-4 w-4" /> Véhicules suivis ({client.vehicles.length})</CardTitle></CardHeader>
        <CardContent>
          {client.vehicles.length === 0 ? <p className="text-sm text-muted-foreground">Aucun véhicule rattaché dans l’archive.</p> : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {client.vehicles.map((v) => (
                <div key={v.id} className="rounded-md border p-3 text-sm">
                  <p className="font-semibold">{v.matricule}</p>
                  <p className="text-xs text-muted-foreground">{v.marque} {v.modele}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{v.numeroChassis || "Châssis non renseigné"} · {v._count.archiveFactures} facture(s)</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4" /> Historique des factures ({client.archiveFactures.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {client.archiveFactures.map((f) => (
            <details key={f.id} className="rounded-md border text-sm">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-3">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{new Date(f.dateFacture).toLocaleDateString("fr-FR")}</span>
                  <span className="font-mono text-xs text-muted-foreground">{f.numeroSource || "N° non renseigné"}</span>
                  {f.isProforma ? <Badge variant="outline" className="border-amber-300 text-amber-800">Proforma</Badge> : null}
                  {f.vehicle?.matricule ? <Badge variant="outline">{f.vehicle.matricule}</Badge> : null}
                </span>
                <span className="font-semibold">{fcfa(f.montant)}</span>
              </summary>
              <div className="border-t bg-muted/20 p-3">
                {f.objet ? <p className="mb-2 text-xs"><span className="text-muted-foreground">Objet : </span>{f.objet}</p> : null}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-xs">
                    <thead className="text-left text-muted-foreground"><tr><th className="py-1">Désignation</th><th className="py-1">Réf.</th><th className="py-1 text-right">Qté</th><th className="py-1 text-right">P.U.</th><th className="py-1 text-right">Total</th></tr></thead>
                    <tbody>
                      {(Array.isArray(f.lignes) ? f.lignes : []).map((l: any, i: number) => (
                        <tr key={i} className="border-t"><td className="py-1">{l.designation}</td><td className="py-1 font-mono">{l.reference || "—"}</td><td className="py-1 text-right">{l.quantite ?? "—"}</td><td className="py-1 text-right">{l.pu != null ? l.pu.toLocaleString("fr-FR") : "—"}</td><td className="py-1 text-right">{l.total != null ? l.total.toLocaleString("fr-FR") : "—"}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                  {f.mainOeuvre ? <span>Main d’œuvre : {fcfa(f.mainOeuvre)}</span> : null}
                  {f.montantTVA ? <span>TVA : {fcfa(f.montantTVA)}</span> : null}
                  {f.montantAIR ? <span>AIR : {fcfa(f.montantAIR)}</span> : null}
                  {f.montantIR ? <span>IR : {fcfa(f.montantIR)}</span> : null}
                  <span>Date : {f.dateSource === "document" ? "facture" : "estimée (fichier)"}</span>
                  {Array.isArray(f.sourceFiles) && f.sourceFiles.length ? <span>Source : {String(f.sourceFiles[0]).split("\\").pop()}</span> : null}
                </div>
              </div>
            </details>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
