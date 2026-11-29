"use client";

import { useState } from "react";
import { createFicheCloture } from "@/lib/actions/cloture";
import { SignaturePad } from "@/components/ordres/signature-pad";
import { useRouter } from "next/navigation";

interface ClotureDialogProps {
  ordreReparationId: string;
}

export function ClotureDialog({ ordreReparationId }: ClotureDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [avertissement, setAvertissement] = useState<string | null>(null);

  async function handleSign(signature: string) {
    setLoading(true);
    setErreur(null);
    setAvertissement(null);
    try {
      const resultat = await createFicheCloture(ordreReparationId, signature);
      if (resultat && "error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      if (resultat && "avertissement" in resultat && resultat.avertissement) {
        setAvertissement(String(resultat.avertissement));
      }
      router.refresh();
    } catch {
      setErreur("Clôture impossible (erreur inattendue)");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={loading ? "pointer-events-none opacity-50" : ""}>
      <SignaturePad label="Clôturer l'OR" onSign={handleSign} />
      {erreur && (
        <p className="mt-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erreur}
        </p>
      )}
      {avertissement && (
        <p className="mt-2 rounded-md border border-yellow-300 bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
          {avertissement}
        </p>
      )}
    </div>
  );
}
