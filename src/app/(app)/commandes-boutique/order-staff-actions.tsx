"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban, CheckCircle2 } from "lucide-react";
import { annulerCommande, validerPaiementCommande } from "@/lib/actions/boutique";
import { Button } from "@/components/ui/button";

export function OrderStaffActions({
  commandeId,
  numero,
  statut,
  peutTraiter,
}: {
  commandeId: string;
  numero: string;
  statut: string;
  peutTraiter: boolean;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [confirmation, setConfirmation] = useState<"valider" | "annuler" | null>(null);

  if (!peutTraiter) {
    return (
      <span className="text-xs text-muted-foreground">
        Validation réservée au magasin / admin
      </span>
    );
  }

  const finalisee = statut === "PAYEE" || statut === "ANNULEE";

  function valider() {
    demarrer(async () => {
      const resultat = await validerPaiementCommande(commandeId);
      setConfirmation(null);
      if (resultat.ok) {
        toast.success(resultat.message);
        router.refresh();
      } else {
        toast.error(resultat.message);
      }
    });
  }

  function annuler() {
    demarrer(async () => {
      const resultat = await annulerCommande(commandeId, "Annulée depuis la gestion boutique");
      setConfirmation(null);
      if (resultat.ok) {
        toast.success(resultat.message);
        router.refresh();
      } else {
        toast.error(resultat.message);
      }
    });
  }

  if (finalisee) {
    return <span className="text-xs text-muted-foreground">Traitée</span>;
  }

  if (confirmation === "valider") {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-muted-foreground">
          Confirmer le paiement de {numero} ? Les pièces sortiront du stock.
        </p>
        <div className="flex gap-1.5">
          <Button size="xs" onClick={valider} disabled={enCours}>
            Confirmer
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setConfirmation(null)} disabled={enCours}>
            Annuler
          </Button>
        </div>
      </div>
    );
  }

  if (confirmation === "annuler") {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-muted-foreground">Annuler la commande {numero} ?</p>
        <div className="flex gap-1.5">
          <Button size="xs" variant="destructive" onClick={annuler} disabled={enCours}>
            Oui, annuler
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setConfirmation(null)} disabled={enCours}>
            Retour
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <Button size="xs" variant="outline" onClick={() => setConfirmation("valider")} title="Valider la réception du paiement">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Valider paiement
      </Button>
      <Button size="xs" variant="ghost" onClick={() => setConfirmation("annuler")} title="Annuler la commande">
        <Ban className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
