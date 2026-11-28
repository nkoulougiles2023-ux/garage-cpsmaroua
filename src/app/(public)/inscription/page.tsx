import type { Metadata } from "next";
import { AuthShell } from "@/components/public/auth/auth-shell";
import { InscriptionForm } from "@/components/public/auth/inscription-form";

export const metadata: Metadata = {
  title: "Créer un compte client",
  description:
    "Créez votre compte client Garages CPS Maroua pour suivre vos réparations, vos factures et vos commandes de pièces.",
  robots: { index: true, follow: true },
};

export default function InscriptionPage() {
  return (
    <AuthShell
      titre={<>Ouvrez votre dossier client.</>}
      titreCarte="Créer un compte"
      faits={[
        {
          cle: "Suivi",
          valeur:
            "Retrouvez l'état de votre véhicule, les interventions et les pièces utilisées.",
        },
        {
          cle: "Factures",
          valeur: "Consultez et téléchargez vos factures et vos paiements.",
        },
        {
          cle: "Véhicules",
          valeur:
            "Un même compte peut regrouper plusieurs véhicules (voiture, utilitaire, camion, bus).",
        },
      ]}
    >
      <InscriptionForm />
    </AuthShell>
  );
}
