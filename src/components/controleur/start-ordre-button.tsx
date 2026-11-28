"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateOrdreStatut } from "@/lib/actions/ordres";
import { StatutOR } from "@prisma/client";

/** Démarre l'intervention (EN_ATTENTE → EN_COURS). */
export function StartOrdreButton({ ordreId }: { ordreId: string }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);

  async function demarrer() {
    setEnCours(true);
    try {
      const resultat = await updateOrdreStatut(ordreId, StatutOR.EN_COURS);
      if ("error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success("Intervention démarrée — le dossier passe en cours.");
      router.refresh();
    } catch {
      toast.error("Démarrage impossible.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={demarrer} disabled={enCours} title="Passer l'OR en cours de réparation">
      <PlayCircle className="mr-1 h-4 w-4" />
      {enCours ? "Démarrage…" : "Démarrer l'intervention"}
    </Button>
  );
}
