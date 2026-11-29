"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FilePlus2, Search, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getClients } from "@/lib/actions/clients";
import { createBonCommande, getOrdresPourBonClient } from "@/lib/actions/bons-commande";

type ClientBon = { id: string; nom: string; prenom: string; telephone: string };
type OrdreBon = {
  id: string;
  numeroOR: string;
  vehicle: { marque: string; modele: string; matricule: string };
};

export function BonCommandeForm() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [recherche, setRecherche] = React.useState("");
  const [clients, setClients] = React.useState<ClientBon[]>([]);
  const [clientChoisi, setClientChoisi] = React.useState<ClientBon | null>(null);
  const [ordres, setOrdres] = React.useState<OrdreBon[]>([]);
  const [ordreId, setOrdreId] = React.useState("");
  const [numero, setNumero] = React.useState("");
  const [montant, setMontant] = React.useState("");
  const [echeance, setEcheance] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [fichier, setFichier] = React.useState<File | null>(null);
  const [erreur, setErreur] = React.useState<string | null>(null);
  const [enCours, setEnCours] = React.useState(false);

  async function chercherClients(texte: string) {
    const resultat = await getClients(texte);
    setClients(resultat as ClientBon[]);
  }

  async function choisirClient(client: ClientBon) {
    setClientChoisi(client);
    setOrdreId("");
    const liste = await getOrdresPourBonClient(client.id);
    setOrdres(liste as OrdreBon[]);
  }

  function reinitialiser() {
    setRecherche("");
    setClients([]);
    setClientChoisi(null);
    setOrdres([]);
    setOrdreId("");
    setNumero("");
    setMontant("");
    setEcheance("");
    setNotes("");
    setFichier(null);
    setErreur(null);
  }

  async function envoyer() {
    if (!clientChoisi) {
      setErreur("Sélectionnez le client ou la société.");
      return;
    }
    if (numero.trim().length < 2) {
      setErreur("Saisissez le numéro du bon de commande.");
      return;
    }
    setEnCours(true);
    setErreur(null);
    try {
      const donnees = new FormData();
      donnees.set("numero", numero);
      donnees.set("clientId", clientChoisi.id);
      donnees.set("montant", montant);
      donnees.set("dateEcheance", echeance);
      donnees.set("ordreReparationId", ordreId);
      donnees.set("notes", notes);
      if (fichier) donnees.set("fichier", fichier);

      const resultat = await createBonCommande(donnees);
      if ("error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      toast.success("Bon de commande enregistré.");
      setOpen(false);
      reinitialiser();
      router.refresh();
    } catch {
      setErreur("Enregistrement impossible (erreur inattendue).");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(valeur) => {
        setOpen(valeur);
        if (!valeur) reinitialiser();
      }}
    >
      <DialogTrigger render={<Button />}>
        <FilePlus2 className="mr-2 h-4 w-4" />
        Nouveau bon de commande
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Enregistrer un bon de commande</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Client */}
          <div className="flex flex-col gap-1.5">
            <Label>Client / société *</Label>
            {clientChoisi ? (
              <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2 text-sm">
                <span>
                  <b>
                    {clientChoisi.prenom} {clientChoisi.nom}
                  </b>{" "}
                  — {clientChoisi.telephone}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setClientChoisi(null);
                    setOrdres([]);
                    setOrdreId("");
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <Input
                    placeholder="Rechercher un client (nom, téléphone)…"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && chercherClients(recherche)}
                  />
                  <Button type="button" variant="outline" onClick={() => chercherClients(recherche)}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
                {clients.length > 0 && (
                  <div className="max-h-40 overflow-y-auto rounded-md border">
                    {clients.slice(0, 20).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => choisirClient(c)}
                        className="flex w-full items-center justify-between border-b px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent"
                      >
                        <span>
                          {c.prenom} {c.nom}
                        </span>
                        <span className="text-xs text-muted-foreground">{c.telephone}</span>
                      </button>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  La société doit déjà exister comme client. Sinon, créez-la via Nouvelle réception.
                </p>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bc-numero">Numéro du bon *</Label>
              <Input
                id="bc-numero"
                placeholder="Ex. BC-2026-014"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bc-montant">Montant du bon (FCFA)</Label>
              <Input
                id="bc-montant"
                type="number"
                min={0}
                placeholder="250000"
                value={montant}
                onChange={(e) => setMontant(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bc-echeance">Date d&apos;échéance</Label>
              <Input
                id="bc-echeance"
                type="date"
                value={echeance}
                onChange={(e) => setEcheance(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bc-ordre">Dossier lié (optionnel)</Label>
              <select
                id="bc-ordre"
                value={ordreId}
                onChange={(e) => setOrdreId(e.target.value)}
                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                disabled={!clientChoisi || ordres.length === 0}
              >
                <option value="">Aucun dossier</option>
                {ordres.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.numeroOR} — {o.vehicle.marque} {o.vehicle.modele} ({o.vehicle.matricule})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bc-notes">Notes</Label>
            <Input
              id="bc-notes"
              placeholder="Objet des travaux, contact société…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Scan du bon (PDF ou photo)</Label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-3 text-sm hover:bg-muted/40">
              <Upload className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {fichier ? `${fichier.name} (${Math.round(fichier.size / 1024)} Ko)` : "Choisir un fichier…"}
              </span>
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
              />
            </label>
            <p className="text-xs text-muted-foreground">PDF, JPG, PNG ou WEBP — 6 Mo maximum.</p>
          </div>

          {erreur && (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erreur}
            </p>
          )}
        </div>

        <div className="-mx-4 -mb-4 flex justify-end gap-2 rounded-b-xl border-t bg-muted/50 p-4">
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={enCours}>
            Annuler
          </Button>
          <Button onClick={envoyer} disabled={enCours}>
            {enCours ? "Enregistrement…" : "Enregistrer le bon"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
