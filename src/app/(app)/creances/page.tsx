import Link from "next/link";
import { requireRole } from "@/lib/auth-utils";
import { getCreances } from "@/lib/actions/creances";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RelanceCreanceButton } from "@/components/creances/relance-button";
import { AlertTriangle, FileText, HandCoins, Wallet } from "lucide-react";

function fcfa(montant: number) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

function dateCourte(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("fr-FR");
}

export default async function CreancesPage() {
  await requireRole(["ADMIN", "CONTROLEUR"]);
  const creances = await getCreances();

  const enCours = creances.filter((c) => c.statut === "EN_COURS");
  const enRetard = enCours.filter((c) => c.enRetard);
  const soldees = creances.filter((c) => c.statut === "SOLDEE");
  const montantDu = enCours.reduce((somme, c) => somme + c.solde, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <HandCoins className="h-6 w-6" />
          Créances & recouvrement
        </h1>
        <p className="text-sm text-muted-foreground">
          Véhicules sortis avec un solde impayé : échéancier de paiement, relances et bordereau de
          sortie signé.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Créances en cours</p>
            <p className="text-2xl font-bold">{enCours.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" /> En retard de paiement
            </p>
            <p className="text-2xl font-bold text-destructive">{enRetard.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" /> Montant dû
            </p>
            <p className="text-xl font-bold">{fcfa(montantDu)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Créances soldées</p>
            <p className="text-2xl font-bold text-green-700">{soldees.length}</p>
          </CardContent>
        </Card>
      </div>

      {creances.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <HandCoins className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">Aucune créance client.</p>
            <p className="max-w-lg text-sm text-muted-foreground">
              Lorsqu&apos;une facture n&apos;est pas entièrement payée, utilisez le bouton
              « Autoriser la sortie » dans la rubrique Factures pour enregistrer l&apos;échéancier.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {creances.map((creance) => (
            <Card key={creance.id}>
              <CardContent className="space-y-3 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {creance.client.prenom} {creance.client.nom}
                      </span>
                      <Badge
                        className={
                          creance.statut === "SOLDEE"
                            ? "bg-green-100 text-green-800 border-green-200"
                            : creance.enRetard
                              ? "bg-red-100 text-red-800 border-red-200"
                              : "bg-amber-100 text-amber-800 border-amber-200"
                        }
                      >
                        {creance.statut === "SOLDEE"
                          ? "Soldée"
                          : creance.enRetard
                            ? "En retard"
                            : "En cours"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Facture {creance.facture.numeroFacture} · OR{" "}
                        {creance.ordreReparation.numeroOR}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {creance.ordreReparation.vehicle.marque}{" "}
                      {creance.ordreReparation.vehicle.modele} (
                      {creance.ordreReparation.vehicle.matricule}) — {creance.client.telephone}
                    </p>
                    <p className="text-sm">
                      Solde autorisé : <b>{fcfa(creance.montantInitial)}</b> · Reste actuel :{" "}
                      <b>{fcfa(creance.solde)}</b>
                      {creance.motif && <> · {creance.motif}</>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Sortie le {dateCourte(creance.dateSortie)} · Dernière relance :{" "}
                      {dateCourte(creance.dernierRelance)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={
                        <Link href={`/api/pdf/bordereau/${creance.id}`} target="_blank" />
                      }
                    >
                      <FileText className="mr-1 h-4 w-4" />
                      Bordereau
                    </Button>
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={<Link href={`/ordres/${creance.ordreReparation.id}`} />}
                    >
                      Voir le dossier
                    </Button>
                    {creance.statut === "EN_COURS" && (
                      <RelanceCreanceButton creanceId={creance.id} />
                    )}
                  </div>
                </div>

                <div className="rounded-md border bg-muted/30 p-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Échéancier de paiement
                  </p>
                  <div className="grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    {creance.echeances.map((echeance) => (
                      <div
                        key={echeance.id}
                        className={`flex items-center justify-between rounded px-2 py-1 ${
                          echeance.enRetard ? "bg-red-50 text-red-800" : "bg-background"
                        }`}
                      >
                        <span>
                          {dateCourte(echeance.dateEcheance)} —{" "}
                          {echeance.statut === "PAYEE"
                            ? "payée"
                            : echeance.statut === "PARTIELLE"
                              ? `partielle (${fcfa(echeance.montantRegle)})`
                              : "à payer"}
                        </span>
                        <b>{fcfa(echeance.montant)}</b>
                      </div>
                    ))}
                  </div>
                  {creance.prochaineEcheance && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Prochaine échéance : {dateCourte(creance.prochaineEcheance.dateEcheance)} —{" "}
                      {fcfa(creance.prochaineEcheance.montant)}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
