"use client";

import { useRouter } from "next/navigation";
import { EncaissementDialog } from "./encaissement-dialog";

interface FacturePaymentButtonProps {
  factureId: string;
  ordreReparationId: string;
  montantRestant: number;
}

export function FacturePaymentButton({
  factureId,
  ordreReparationId,
  montantRestant,
}: FacturePaymentButtonProps) {

  return (
    <EncaissementDialog
      montant={montantRestant}
      ordreReparationId={ordreReparationId}
      factureId={factureId}
      typePaiement="SOLDE_FINAL"
      label={`Encaisser le solde (${montantRestant.toLocaleString("fr-FR")} FCFA)`}
    />
  );
}
