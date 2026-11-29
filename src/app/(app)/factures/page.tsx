import { requireRole } from "@/lib/auth-utils";
import { getFactures } from "@/lib/actions/factures";
import { getSituationsOuvertes } from "@/lib/facturation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Banknote, FileText, Receipt } from "lucide-react";
import { FacturePaymentButton } from "@/components/payments/facture-payment-button";
import { EmettreFactureButton } from "@/components/factures/emettre-facture-button";
import { AutoriserSortieDialog } from "@/components/creances/autoriser-sortie-dialog";

function fcfa(montant: number) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

export default async function FacturesPage() {
  await requireRole(["ADMIN", "CONTROLEUR"]);
  const [factures, dossiers] = await Promise.all([getFactures(), getSituationsOuvertes()]);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Receipt className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Factures</h1>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Factures émises ({factures.length})
        </h2>
        {factures.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Aucune facture émise pour l&apos;instant.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {factures.map((f) => (
              <Card key={f.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div className="space-y-1">
                    <p className="font-medium">{f.numeroFacture}</p>
                    <p className="text-sm text-muted-foreground">
                      OR: {f.ordreReparation.numeroOR} — {f.client.prenom} {f.client.nom}
                    </p>
                    <p className="text-sm">
                      Total: <span className="font-bold">{fcfa(f.montantTotal)}</span>
                      {f.montantPaye > 0 && (
                        <span className="ml-2 text-muted-foreground">
                          versé {fcfa(f.montantPaye)}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(f.dateEmission).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Badge variant={f.statut === "PAYEE" ? "default" : "secondary"}>
                        {f.statut === "PAYEE"
                          ? "Payée"
                          : f.statut === "PROFORMA"
                            ? "Proforma"
                            : "En attente"}
                      </Badge>
                      {f.montantRestant > 0 && (
                        <p className="mt-1 text-xs text-destructive">
                          Reste: {fcfa(f.montantRestant)}
                        </p>
                      )}
                    </div>
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={<Link href={`/api/pdf/facture/${f.id}`} target="_blank" />}
                    >
                      <FileText className="mr-1 h-4 w-4" />
                      PDF
                    </Button>
                    {f.statut === "PROFORMA" ? (
                      <EmettreFactureButton
                        ordreReparationId={f.ordreReparationId}
                        label="Finaliser la facture"
                      />
                    ) : (
                      f.montantRestant > 0 && (
                        <FacturePaymentButton
                          factureId={f.id}
                          ordreReparationId={f.ordreReparationId}
                          montantRestant={f.montantRestant}
                        />
                      )
                    )}
                    {f.statut !== "PROFORMA" &&
                      f.montantRestant > 0 &&
                      (f.creance ? (
                        <div className="flex flex-col items-end gap-1">
                          <Badge className="border-amber-200 bg-amber-100 text-amber-800">
                            Sortie autorisée
                          </Badge>
                          <Button
                            nativeButton={false}
                            variant="outline"
                            size="sm"
                            render={
                              <Link href={`/api/pdf/bordereau/${f.creance.id}`} target="_blank" />
                            }
                          >
                            <FileText className="mr-1 h-4 w-4" />
                            Bordereau
                          </Button>
                        </div>
                      ) : (
                        <AutoriserSortieDialog
                          factureId={f.id}
                          numeroFacture={f.numeroFacture}
                          montantRestant={f.montantRestant}
                        />
                      ))}
                    {f.client.attestationServicesFaits && (
                      <Button
                        nativeButton={false}
                        variant="outline"
                        size="sm"
                        render={<Link href={`/api/pdf/attestation/${f.id}`} target="_blank" />}
                      >
                        <FileText className="mr-1 h-4 w-4" />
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
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Dossiers en cours — situation ({dossiers.length})
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Paiements reçus et coûts constatés avant l&apos;émission de la facture. La facture
          est émise à la clôture du dossier ou manuellement.
        </p>
        {dossiers.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Aucun dossier en cours avec un paiement ou des pièces enregistrées.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {dossiers.map((d) => (
              <Card key={d.id}>
                <CardContent className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {d.numeroOR} — {d.clientPrenom} {d.clientNom}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {d.vehicule} ({d.matricule})
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span>Pièces : {fcfa(d.montantPieces)}</span>
                      <span>Main-d&apos;œuvre : {fcfa(d.montantMainOeuvre)}</span>
                      <span className="font-semibold">Total estimé : {fcfa(d.montantTotal)}</span>
                    </div>
                    <p className="text-sm">
                      <span className="font-semibold text-green-800">
                        Acompte versé : {fcfa(d.montantPaye)}
                      </span>
                      {d.montantTotal > 0 && (
                        <span className="ml-2 text-muted-foreground">
                          Reste estimé : {fcfa(Math.max(0, d.montantRestant))}
                        </span>
                      )}
                    </p>
                    {d.montantTotal === 0 && (
                      <p className="text-xs text-muted-foreground">
                        Facture à établir : enregistrez les pièces et la main-d&apos;œuvre du
                        dossier (picklist).
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-start md:self-center">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={<Link href={`/ordres/${d.id}`} />}
                    >
                      Voir le dossier
                    </Button>
                    <EmettreFactureButton ordreReparationId={d.id} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
