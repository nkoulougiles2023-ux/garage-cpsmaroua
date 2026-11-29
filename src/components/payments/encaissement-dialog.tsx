"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Banknote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPaiement } from "@/lib/actions/paiements";
import type { MethodePaiement, TypePaiement } from "@prisma/client";

const METHODES: { label: string; value: MethodePaiement }[] = [
  { label: "Espèces", value: "ESPECES" },
  { label: "Virement", value: "VIREMENT" },
  { label: "Mobile Money (déjà reçu)", value: "MOBILE_MONEY" },
];

interface EncaissementDialogProps {
  montant: number;
  ordreReparationId: string;
  typePaiement: TypePaiement;
  picklistId?: string;
  factureId?: string;
  label?: string;
}

/** Encaissement au guichet : espèces, virement ou mobile money déjà reçu. */
export function EncaissementDialog({
  montant,
  ordreReparationId,
  typePaiement,
  picklistId,
  factureId,
  label = "Encaisser",
}: EncaissementDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [montantSaisi, setMontantSaisi] = React.useState(String(montant));
  const [methode, setMethode] = React.useState<MethodePaiement>("ESPECES");
  const [reference, setReference] = React.useState("");
  const [erreur, setErreur] = React.useState<string | null>(null);
  const [enCours, setEnCours] = React.useState(false);

  async function valider() {
    const valeur = Number(montantSaisi);
    if (!Number.isInteger(valeur) || valeur <= 0) {
      setErreur("Montant invalide (entier FCFA strictement positif).");
      return;
    }
    setEnCours(true);
    setErreur(null);
    try {
      const resultat = await createPaiement({
        montant: valeur,
        type: typePaiement,
        methode,
        ordreReparationId,
        picklistId,
        factureId,
        referencePaiement: reference.trim() || undefined,
      });
      if (resultat && "error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      toast.success(`Encaissement enregistré : ${valeur.toLocaleString("fr-FR")} FCFA`);
      setOpen(false);
      setReference("");
      router.refresh();
    } catch {
      setErreur("Encaissement impossible (erreur inattendue).");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(valeur) => {
        setOpen(valeur);
        if (!valeur) {
          setErreur(null);
          setReference("");
          setMontantSaisi(String(montant));
          setMethode("ESPECES");
        }
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Banknote className="mr-1 h-4 w-4" />
        {label}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Encaisser un paiement</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-muted p-3 text-center">
            <p className="text-sm text-muted-foreground">Montant attendu</p>
            <p className="text-2xl font-bold">{montant.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="montant-encaissement">Montant reçu (FCFA)</Label>
            <Input
              id="montant-encaissement"
              type="number"
              min={1}
              value={montantSaisi}
              onChange={(e) => setMontantSaisi(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Méthode</Label>
            <Select value={methode} onValueChange={(v) => setMethode(v as MethodePaiement)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METHODES.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reference-encaissement">Référence (optionnel)</Label>
            <Input
              id="reference-encaissement"
              placeholder="N° reçu, transaction…"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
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
          <Button onClick={valider} disabled={enCours}>
            {enCours ? "Enregistrement…" : "Confirmer l'encaissement"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
