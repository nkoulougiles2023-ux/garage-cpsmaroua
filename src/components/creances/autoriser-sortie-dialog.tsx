"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarClock, Plus, Trash2, Unlock } from "lucide-react";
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
import { autoriserSortieAvecSolde } from "@/lib/actions/creances";

function dateDans(jours: number) {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return d.toISOString().slice(0, 10);
}

interface AutoriserSortieDialogProps {
  factureId: string;
  numeroFacture: string;
  montantRestant: number;
}

export function AutoriserSortieDialog({
  factureId,
  numeroFacture,
  montantRestant,
}: AutoriserSortieDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [motif, setMotif] = React.useState("Sortie autorisée avec solde impayé");
  const [notes, setNotes] = React.useState("");
  const [echeances, setEcheances] = React.useState([
    { dateEcheance: dateDans(30), montant: String(montantRestant) },
  ]);
  const [enCours, setEnCours] = React.useState(false);
  const [erreur, setErreur] = React.useState<string | null>(null);

  const total = echeances.reduce((somme, e) => somme + (Number(e.montant) || 0), 0);
  const equilibre = total === montantRestant;

  function modifier(index: number, cle: "dateEcheance" | "montant", valeur: string) {
    setEcheances((liste) => liste.map((e, i) => (i === index ? { ...e, [cle]: valeur } : e)));
  }

  async function valider() {
    setEnCours(true);
    setErreur(null);
    try {
      const resultat = await autoriserSortieAvecSolde(factureId, {
        motif,
        notes,
        echeances: echeances.map((e) => ({
          dateEcheance: e.dateEcheance,
          montant: Number(e.montant),
        })),
      });
      if (resultat && "error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      toast.success("Autorisation de sortie enregistrée — bordereau disponible.");
      setOpen(false);
      router.refresh();
    } catch {
      setErreur("Autorisation impossible (erreur inattendue).");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Unlock className="mr-1 h-4 w-4" />
        Autoriser la sortie
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Sortie avec solde impayé — facture {numeroFacture}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Reste à payer : <b>{montantRestant.toLocaleString("fr-FR")} FCFA</b>. Le véhicule peut
            sortir ; le client s&apos;engage à payer selon l&apos;échéancier ci-dessous.
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="creance-motif">Motif / justification</Label>
            <Input
              id="creance-motif"
              value={motif}
              onChange={(e) => setMotif(e.target.value)}
              placeholder="Sortie autorisée par la direction…"
            />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4" /> Échéancier de paiement
            </Label>
            {echeances.map((echeance, index) => (
              <div key={index} className="flex items-end gap-2">
                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Date d&apos;échéance {index + 1}</span>
                  <Input
                    type="date"
                    value={echeance.dateEcheance}
                    onChange={(e) => modifier(index, "dateEcheance", e.target.value)}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Montant (FCFA)</span>
                  <Input
                    type="number"
                    min={1}
                    value={echeance.montant}
                    onChange={(e) => modifier(index, "montant", e.target.value)}
                  />
                </div>
                {echeances.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEcheances((liste) => liste.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))}
            {echeances.length < 6 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setEcheances((liste) => [
                    ...liste,
                    { dateEcheance: dateDans(30 * (liste.length + 1)), montant: "" },
                  ])
                }
              >
                <Plus className="mr-1 h-4 w-4" /> Ajouter une échéance
              </Button>
            )}
            <p className={`text-sm ${equilibre ? "text-green-700" : "text-destructive"}`}>
              Total échéancé : {total.toLocaleString("fr-FR")} FCFA /{" "}
              {montantRestant.toLocaleString("fr-FR")} FCFA
              {!equilibre && " — le total doit être égal au reste à payer."}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="creance-notes">Notes internes (optionnel)</Label>
            <Input
              id="creance-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contact, garanties, conditions…"
            />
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
          <Button onClick={valider} disabled={enCours || !equilibre}>
            {enCours ? "Enregistrement…" : "Autoriser la sortie"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
