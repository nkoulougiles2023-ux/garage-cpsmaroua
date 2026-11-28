"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { marquerDemandeTraitee } from "@/lib/actions/boutique";

export function DemandeActions({
  demandeId,
  dejaTraitee,
}: {
  demandeId: string;
  dejaTraitee: boolean;
}) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  if (dejaTraitee) {
    return <span className="text-xs text-muted-foreground">Traitée</span>;
  }

  return (
    <Button
      size="xs"
      variant="outline"
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const resultat = await marquerDemandeTraitee(demandeId);
          if (resultat.ok) {
            toast.success(resultat.message);
            router.refresh();
          } else {
            toast.error(resultat.message);
          }
        })
      }
    >
      <Check className="h-3.5 w-3.5" />
      Marquer traitée
    </Button>
  );
}
