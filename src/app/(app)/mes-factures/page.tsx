import Link from "next/link";
import { requireRole } from "@/lib/auth-utils";
import { getMaSituation, getMyFactures } from "@/lib/actions/client-portal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Banknote, FileText, Receipt } from "lucide-react";
import { StatutFacture } from "@prisma/client";

function formatFCFA(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function MesFacturesPage() {
  await requireRole(["CLIENT"]);
  const [factures, situations] = await Promise.all([getMyFactures(), getMaSituation()]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Mes factures</h1>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Factures émises ({factures.length})
        </h2>
        {factures.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-10 text-center">
            <Receipt className="mb-3 h-9 w-9 text-muted-foreground" />
            <p className="text-muted-foreground">Aucune facture émise pour l&apos;instant.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {factures.map((f) => (
              <Card key={f.id} className="transition-colors hover:bg-muted/50">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold">{f.numeroFacture}</span>
                      {f.statut === StatutFacture.PAYEE ? (
                        <Badge className="border-green-200 bg-green-100 text-green-800">
                          Payée
                        </Badge>
                      ) : (
                        <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800">
                          En attente — Reste {formatFCFA(f.montantRestant)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      OR : {f.ordreReparation.numeroOR} —{" "}
                      {f.ordreReparation.vehicle.marque}{" "}
                      {f.ordreReparation.vehicle.modele} (
                      {f.ordreReparation.vehicle.matricule})
                    </p>
                    <p className="text-sm font-medium">
                      Total : {formatFCFA(f.montantTotal)} · Versé :{" "}
                      {formatFCFA(f.montantPaye)}
                    </p>
                    {f.creance && (
                      <div className="mt-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs text-amber-900">
                        <b>Solde échelonné :</b> {formatFCFA(f.creance.montantInitial)} —{" "}
                        {f.creance.echeances
                          .map(
                            (e: any) =>
                              `${new Date(e.dateEcheance).toLocaleDateString("fr-FR")} : ${formatFCFA(e.montant)}`
                          )
                          .join(" · ")}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm text-muted-foreground">
                      {new Date(f.dateEmission).toLocaleDateString("fr-FR")}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      render={
                        <Link href={"/api/pdf/facture/" + f.id} target="_blank" />
                      }
                    >
                      <FileText className="mr-1 h-3 w-3" />
                      PDF
                    </Button>
                    {f.client.attestationServicesFaits && (
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <Link href={"/api/pdf/attestation/" + f.id} target="_blank" />
                        }
                      >
                        <FileText className="mr-1 h-3 w-3" />
                        Attestation
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Banknote className="h-5 w-5" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Dossiers en cours ({situations.length})
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Acomptes versés et coûts constatés sur vos réparations en cours. La facture est
          émise à la clôture du dossier.
        </p>
        {situations.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Aucun dossier en cours.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {situations.map((s) => (
              <Card key={s.id}>
                <CardContent className="space-y-1 py-4">
                  <p className="font-medium">
                    {s.numeroOR} — {s.vehicule} ({s.matricule})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Pièces : {formatFCFA(s.montantPieces)} · Main-d&apos;œuvre :{" "}
                    {formatFCFA(s.montantMainOeuvre)} · Total estimé :{" "}
                    <span className="font-medium">{formatFCFA(s.montantTotal)}</span>
                  </p>
                  <p className="text-sm font-semibold text-green-800">
                    Acompte versé : {formatFCFA(s.montantPaye)}
                  </p>
                  {s.montantTotal === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Le détail des pièces et de la main-d&apos;œuvre sera disponible dès
                      l&apos;enregistrement au dossier.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
