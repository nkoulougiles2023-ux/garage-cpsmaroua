"use client";

import { useRouter } from "next/navigation";
import { EncaissementDialog } from "./encaissement-dialog";

interface PicklistPaymentButtonProps {
  picklistId: string;
  ordreReparationId: string;
  montant: number;
}

export function PicklistPaymentButton({
  picklistId,
  ordreReparationId,
  montant,
}: PicklistPaymentButtonProps) {

  return (
    <EncaissementDialog
      montant={montant}
      ordreReparationId={ordreReparationId}
      picklistId={picklistId}
      typePaiement="PICKLIST"
      label={`Encaisser ${montant.toLocaleString("fr-FR")} FCFA`}
    />
  );
}
