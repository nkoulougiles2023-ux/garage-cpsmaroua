"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { relancerCreance } from "@/lib/actions/creances";

export function RelanceCreanceButton({ creanceId }: { creanceId: string }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const resultat = await relancerCreance(creanceId);
          if (resultat && "error" in resultat && resultat.error) {
            toast.error(String(resultat.error));
            return;
          }
          toast.success("Relance enregistrée.");
          router.refresh();
        })
      }
    >
      <PhoneCall className="mr-1 h-4 w-4" />
      {enCours ? "Enregistrement…" : "Relancer"}
    </Button>
  );
}
