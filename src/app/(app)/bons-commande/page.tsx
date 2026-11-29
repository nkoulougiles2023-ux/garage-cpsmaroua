import Link from "next/link";
import { requireRole } from "@/lib/auth-utils";
import { getBonsCommande } from "@/lib/actions/bons-commande";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BonCommandeForm } from "@/components/bons-commande/bon-form";
import { BonCommandeActions } from "@/components/bons-commande/bon-actions";
import { StatutBonCommande } from "@prisma/client";
import { CalendarClock, FileCheck2, PhoneCall, Wallet } from "lucide-react";

function fcfa(montant: number | null | undefined) {
  if (montant === null || montant === undefined) return "—";
  return montant.toLocaleString("fr-FR") + " FCFA";
}

function dateCourte(date: Date | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("fr-FR");
}

const STATUT_LABELS: Record<StatutBonCommande, string> = {
  RECU: "Reçu",
  EN_COURS: "Travaux en cours",
  TERMINE: "Travaux terminés",
  REGLE: "Réglé",
  ANNULE: "Annulé",
};

const STATUT_CLASSES: Record<StatutBonCommande, string> = {
  RECU: "bg-yellow-100 text-yellow-800 border-yellow-200",
  EN_COURS: "bg-blue-100 text-blue-800 border-blue-200",
  TERMINE: "bg-purple-100 text-purple-800 border-purple-200",
  REGLE: "bg-green-100 text-green-800 border-green-200",
  ANNULE: "bg-gray-100 text-gray-600 border-gray-200",
};

function echeanceInfo(dateEcheance: Date | null, statut: StatutBonCommande) {
  if (!dateEcheance || statut === "REGLE" || statut === "ANNULE") return null;
  const aujourdHui = new Date();
  aujourdHui.setHours(0, 0, 0, 0);
  const echeance = new Date(dateEcheance);
  echeance.setHours(0, 0, 0, 0);
  const jours = Math.round((echeance.getTime() - aujourdHui.getTime()) / 86_400_000);
  if (jours < 0) return { texte: `En retard de ${Math.abs(jours)} j`, classe: "bg-red-100 text-red-800 border-red-200" };
  if (jours === 0) return { texte: "Échéance aujourd'hui", classe: "bg-red-100 text-red-800 border-red-200" };
  if (jours <= 7) return { texte: `Échéance dans ${jours} j`, classe: "bg-amber-100 text-amber-800 border-amber-200" };
  return { texte: `Échéance : ${dateCourte(dateEcheance)}`, classe: "bg-muted text-muted-foreground" };
}

export default async function BonsCommandePage() {
  const session = await requireRole(["ADMIN", "RECEPTIONNISTE", "CONTROLEUR"]);
  const role = (session.user as any).role as string;
  const bons = await getBonsCommande();

  const enCours = bons.filter((b) => b.statut === "RECU" || b.statut === "EN_COURS" || b.statut === "TERMINE");
  const enRetard = enCours.filter((b) => b.dateEcheance && new Date(b.dateEcheance) < new Date());
  const regles = bons.filter((b) => b.statut === "REGLE");
  const montantEnAttente = enCours.reduce((somme, b) => somme + (b.montant ?? 0), 0);
  const relances = bons.filter((b) => b.dernierRelance).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <FileCheck2 className="h-6 w-6" />
            Bons de commande
          </h1>
          <p className="text-sm text-muted-foreground">
            Réception et scan des bons des sociétés, suivi des travaux, des règlements et des relances.
          </p>
        </div>
        <BonCommandeForm />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Bons en cours</p>
            <p className="text-2xl font-bold">{enCours.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <CalendarClock className="h-4 w-4" /> Échéances dépassées
            </p>
            <p className="text-2xl font-bold text-destructive">{enRetard.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Bons réglés</p>
            <p className="text-2xl font-bold text-green-700">{regles.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" /> Montant en attente
            </p>
            <p className="text-xl font-bold">{fcfa(montantEnAttente)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <b>Règle atelier :</b> pour les sociétés, les travaux ne démarrent qu&apos;après réception du
        bon de commande. Scanner le bon (photo ou PDF) dès sa réception, rattacher le dossier OR
        quand il existe, puis suivre l&apos;échéance et le règlement.
      </div>

      {bons.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileCheck2 className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">Aucun bon de commande enregistré.</p>
            <p className="max-w-lg text-sm text-muted-foreground">
              Cliquez sur « Nouveau bon de commande » pour enregistrer le premier bon : numéro,
              client, montant, échéance et scan du document.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bons.map((bon) => {
            const echeance = echeanceInfo(bon.dateEcheance, bon.statut);
            return (
              <Card key={bon.id}>
                <CardContent className="space-y-3 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{bon.numero}</span>
                        <Badge className={STATUT_CLASSES[bon.statut]}>
                          {STATUT_LABELS[bon.statut]}
                        </Badge>
                        {echeance && (
                          <Badge className={echeance.classe}>{echeance.texte}</Badge>
                        )}
                        {bon.createdBy && (
                          <span className="text-xs text-muted-foreground">
                            reçu par {bon.createdBy.prenom} {bon.createdBy.nom}
                          </span>
                        )}
                      </div>
                      <p className="text-sm">
                        <b>
                          {bon.client.prenom} {bon.client.nom}
                        </b>{" "}
                        <span className="text-muted-foreground">— {bon.client.telephone}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Montant : <span className="font-medium text-foreground">{fcfa(bon.montant)}</span>
                        {" · "}Réception : {dateCourte(bon.dateReception)}
                        {bon.dateReglement && <> · Réglé le {dateCourte(bon.dateReglement)}</>}
                        {bon.notes && <> · {bon.notes}</>}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Dernière relance : {dateCourte(bon.dernierRelance)}
                        {bon.ordreReparation && (
                          <>
                            {" · "}
                            <Link href={`/ordres/${bon.ordreReparation.id}`} className="underline">
                              Dossier {bon.ordreReparation.numeroOR}
                            </Link>
                          </>
                        )}
                      </p>
                    </div>
                    <BonCommandeActions
                      id={bon.id}
                      statut={bon.statut}
                      aFichier={Boolean(bon.fichierNom)}
                      peutSupprimer={role === "ADMIN"}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {relances.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <PhoneCall className="h-4 w-4" /> Dernières relances
            </p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {relances.map((bon) => (
                <li key={bon.id}>
                  {bon.numero} — {bon.client.prenom} {bon.client.nom} : relancé le{" "}
                  {dateCourte(bon.dernierRelance)}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        Les sociétés doivent fournir un bon de commande avant le démarrage. Le scan reste
        consultable par le personnel uniquement. Un bon réglé ou annulé n&apos;est plus relancé.
      </p>
    </div>
  );
}
