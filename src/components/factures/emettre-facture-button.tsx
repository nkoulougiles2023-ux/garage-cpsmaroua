"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createFacture } from "@/lib/actions/factures";

/** Émission manuelle de la facture d'un dossier encore ouvert. */
export function EmettreFactureButton({
  ordreReparationId,
  label = "Émettre la facture",
}: {
  ordreReparationId: string;
  label?: string;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        disabled={enCours}
        onClick={() => {
          setErreur(null);
          demarrer(async () => {
            const resultat = await createFacture(ordreReparationId);
            if (resultat && "error" in resultat && resultat.error) {
              setErreur(String(resultat.error));
              return;
            }
            router.refresh();
          });
        }}
      >
        {enCours ? "Émission…" : label}
      </Button>
      {erreur && <p className="max-w-[260px] text-right text-xs text-destructive">{erreur}</p>}
    </div>
  );
}
