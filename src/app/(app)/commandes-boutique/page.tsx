import { requireRole } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShoppingCart, ClipboardList, CheckCircle2, Clock3 } from "lucide-react";
import { OrderStaffActions } from "./order-staff-actions";
import { DemandeActions } from "./demande-actions";
import { STATUT_LABELS, LIVRAISON_LABELS } from "@/lib/boutique/config";

export const dynamic = "force-dynamic";

const statutClasses: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  PAIEMENT_EN_VERIFICATION: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  PAYEE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  ANNULEE: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function dateFr(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Africa/Douala",
  }).format(date);
}

export default async function CommandesBoutiquePage() {
  const session = await requireRole([Role.ADMIN, Role.MAGASINIER, Role.RECEPTIONNISTE]);
  const role = (session.user as any).role as string;
  const peutTraiter = role === "ADMIN" || role === "MAGASINIER";

  const [commandes, demandes] = await Promise.all([
    db.commande.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { lignes: { select: { designation: true, quantite: true } } },
    }),
    db.demandeDevis.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  const enAttente = commandes.filter((c) =>
    ["EN_ATTENTE_PAIEMENT", "PAIEMENT_EN_VERIFICATION"].includes(c.statut)
  ).length;
  const payees = commandes.filter((c) => c.statut === "PAYEE").length;
  const chiffre = commandes
    .filter((c) => c.statut === "PAYEE")
    .reduce((somme, commande) => somme + commande.total, 0);
  const nouvellesDemandes = demandes.filter((d) => d.statut === "NOUVELLE").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShoppingCart className="h-6 w-6" />
          <div>
            <h1 className="text-2xl font-bold">Boutique en ligne</h1>
            <p className="text-sm text-muted-foreground">
              Commandes de pièces et demandes de devis reçues depuis le site public.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock3 className="h-4 w-4" />
              À traiter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{enAttente}</p>
            <p className="text-xs text-muted-foreground">commandes en attente ou à vérifier</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" />
              Payées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{payees}</p>
            <p className="text-xs text-muted-foreground">commandes encaissées</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShoppingCart className="h-4 w-4" />
              Chiffre boutique
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{chiffre.toLocaleString("fr-FR")} FCFA</p>
            <p className="text-xs text-muted-foreground">total des commandes payées</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ClipboardList className="h-4 w-4" />
              Demandes de devis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{nouvellesDemandes}</p>
            <p className="text-xs text-muted-foreground">nouvelles demandes à rappeler</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Commandes de pièces</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {commandes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Aucune commande boutique pour le moment.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N°</TableHead>
                  <TableHead>Reçue</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commandes.map((commande) => (
                  <TableRow key={commande.id}>
                    <TableCell className="font-mono text-xs">{commande.numero}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{dateFr(commande.createdAt)}</TableCell>
                    <TableCell className="text-sm">
                      {commande.nomClient}
                      <span className="block text-xs text-muted-foreground">
                        {commande.lignes.length} ligne(s) ·{" "}
                        {LIVRAISON_LABELS[commande.livraison] ?? commande.livraison}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      <a href={`tel:+237${commande.telephone}`} className="underline-offset-4 hover:underline">
                        {commande.telephone}
                      </a>
                    </TableCell>
                    <TableCell className="text-xs">
                      {commande.modePaiement === "ORANGE_MONEY" ? "Orange Money" : "Retrait atelier"}
                      {commande.referenceDeclaree && (
                        <span className="block text-[11px] text-muted-foreground">
                          Réf. {commande.referenceDeclaree}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">
                      {commande.total.toLocaleString("fr-FR")} FCFA
                    </TableCell>
                    <TableCell>
                      <Badge className={statutClasses[commande.statut]}>
                        {STATUT_LABELS[commande.statut] ?? commande.statut}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <OrderStaffActions
                        commandeId={commande.id}
                        numero={commande.numero}
                        statut={commande.statut}
                        peutTraiter={peutTraiter}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Demandes de devis</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {demandes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Aucune demande de devis pour le moment.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reçue</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Prestation</TableHead>
                  <TableHead>Véhicule</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {demandes.map((demande) => (
                  <TableRow key={demande.id}>
                    <TableCell className="whitespace-nowrap text-xs">
                      {dateFr(demande.createdAt)}
                    </TableCell>
                    <TableCell className="font-medium">{demande.nom}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <a
                        href={`tel:+237${demande.telephone}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {demande.telephone}
                      </a>
                      <a
                        href={`https://wa.me/237${demande.telephone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 text-xs text-green-700 underline-offset-4 hover:underline dark:text-green-400"
                      >
                        WhatsApp
                      </a>
                    </TableCell>
                    <TableCell className="text-sm">{demande.service || "—"}</TableCell>
                    <TableCell className="text-sm">{demande.vehicule || "—"}</TableCell>
                    <TableCell className="max-w-[22rem] text-xs text-muted-foreground">
                      {demande.message || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          demande.statut === "NOUVELLE"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                            : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        }
                      >
                        {demande.statut === "NOUVELLE" ? "Nouvelle" : "Traitée"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DemandeActions
                        demandeId={demande.id}
                        dejaTraitee={demande.statut === "TRAITEE"}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
