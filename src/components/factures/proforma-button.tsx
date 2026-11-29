"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { emettreProforma } from "@/lib/actions/factures";

/** Émet une facture proforma pour un dossier en cours (sociétés). */
export function ProformaButton({ ordreReparationId }: { ordreReparationId: string }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const resultat = await emettreProforma(ordreReparationId);
          if (resultat && "error" in resultat && resultat.error) {
            toast.error(String(resultat.error));
            return;
          }
          toast.success("Facture proforma émise — PDF disponible dans le dossier.");
          router.refresh();
        })
      }
    >
      <FileClock className="mr-1 h-4 w-4" />
      {enCours ? "Émission…" : "Émettre une proforma"}
    </Button>
  );
}
