"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deliverPicklist } from "@/lib/actions/picklists";

/** Livraison des pièces d'une picklist signée et payée (sortie de stock). */
export function DeliverPicklistButton({ picklistId }: { picklistId: string }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [confirmation, setConfirmation] = useState(false);

  async function livrer() {
    setEnCours(true);
    try {
      const resultat = await deliverPicklist(picklistId);
      if ("error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success("Pièces livrées — stock mis à jour.");
      setConfirmation(false);
      router.refresh();
    } catch {
      toast.error("Livraison impossible.");
    } finally {
      setEnCours(false);
    }
  }

  if (confirmation) {
    return (
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={livrer} disabled={enCours}>
          <PackageCheck className="mr-1 h-4 w-4" />
          {enCours ? "Livraison…" : "Confirmer la sortie"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirmation(false)} disabled={enCours}>
          Annuler
        </Button>
      </div>
    );
  }

  return (
    <Button size="sm" variant="outline" onClick={() => setConfirmation(true)}>
      <PackageCheck className="mr-1 h-4 w-4" />
      Livrer les pièces
    </Button>
  );
}
