"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, FileText, PhoneCall, PlayCircle, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  relancerBonCommande,
  supprimerBonCommande,
  updateStatutBonCommande,
} from "@/lib/actions/bons-commande";
import type { StatutBonCommande } from "@prisma/client";

interface BonCommandeActionsProps {
  id: string;
  statut: StatutBonCommande;
  aFichier: boolean;
  peutSupprimer: boolean;
}

export function BonCommandeActions({ id, statut, aFichier, peutSupprimer }: BonCommandeActionsProps) {
  const router = useRouter();
  const [enCours, setEnCours] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] = React.useState<"annuler" | "supprimer" | null>(null);

  async function executer(action: string, fn: () => Promise<{ error?: unknown } | { data?: unknown }>) {
    setEnCours(action);
    try {
      const resultat = await fn();
      if (resultat && "error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success("Bon de commande mis à jour.");
      router.refresh();
    } catch {
      toast.error("Action impossible.");
    } finally {
      setEnCours(null);
      setConfirmation(null);
    }
  }

  const actif = statut === "RECU" || statut === "EN_COURS" || statut === "TERMINE";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {aFichier && (
        <Button
          nativeButton={false}
          variant="outline"
          size="sm"
          render={<a href={`/api/bons-commande/${id}/fichier`} target="_blank" rel="noopener noreferrer" />}
        >
          <FileText className="mr-1 h-4 w-4" />
          Voir le scan
        </Button>
      )}

      {statut === "RECU" && (
        <Button
          size="sm"
          disabled={enCours !== null}
          onClick={() => executer("demarrer", () => updateStatutBonCommande(id, "EN_COURS"))}
        >
          <PlayCircle className="mr-1 h-4 w-4" />
          Démarrer les travaux
        </Button>
      )}

      {statut === "EN_COURS" && (
        <Button
          size="sm"
          disabled={enCours !== null}
          onClick={() => executer("terminer", () => updateStatutBonCommande(id, "TERMINE"))}
        >
          <CheckCircle2 className="mr-1 h-4 w-4" />
          Travaux terminés
        </Button>
      )}

      {statut !== "REGLE" && statut !== "ANNULE" && (
        <Button
          size="sm"
          variant="outline"
          disabled={enCours !== null}
          onClick={() => executer("regle", () => updateStatutBonCommande(id, "REGLE"))}
        >
          <CheckCircle2 className="mr-1 h-4 w-4 text-green-700" />
          Marquer réglé
        </Button>
      )}

      {actif && (
        <Button
          size="sm"
          variant="outline"
          disabled={enCours !== null}
          onClick={() => executer("relance", () => relancerBonCommande(id))}
        >
          <PhoneCall className="mr-1 h-4 w-4" />
          Relancer
        </Button>
      )}

      {confirmation === "annuler" ? (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="destructive"
            disabled={enCours !== null}
            onClick={() => executer("annuler", () => updateStatutBonCommande(id, "ANNULE"))}
          >
            Confirmer l&apos;annulation
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmation(null)}>
            Retour
          </Button>
        </div>
      ) : (
        actif && (
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => setConfirmation("annuler")}
          >
            <XCircle className="mr-1 h-4 w-4" />
            Annuler le bon
          </Button>
        )
      )}

      {peutSupprimer &&
        (confirmation === "supprimer" ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="destructive"
              disabled={enCours !== null}
              onClick={() => executer("supprimer", () => supprimerBonCommande(id))}
            >
              Confirmer la suppression
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmation(null)}>
              Retour
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => setConfirmation("supprimer")}
            title="Supprimer définitivement (admin)"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        ))}
    </div>
  );
}
