import type { Metadata } from "next";
import { AuthShell } from "@/components/public/auth/auth-shell";
import { ConnexionForm } from "@/components/public/auth/connexion-form";
import { GARAGE } from "@/lib/boutique/config";

export const metadata: Metadata = {
  title: "Connexion — espace atelier & client",
  description:
    "Connectez-vous à votre espace Garages CPS Maroua : suivi des réparations, factures, gestion de l'atelier.",
  robots: { index: false, follow: true },
};

export default function ConnexionPage() {
  return (
    <AuthShell
      titre={<>Votre dossier vous attend.</>}
      titreCarte="Se connecter"
      faits={[
        {
          cle: "Clients",
          valeur:
            "Suivez l'avancement de vos réparations, vos factures et vos commandes de pièces.",
        },
        {
          cle: "Atelier",
          valeur:
            "Réception, magasin, contrôle et administration : un accès par rôle, avec les permissions définies par l'administrateur.",
        },
        {
          cle: "Assistance",
          valeur: `${GARAGE.telephonePrincipal} — du lundi au samedi, à l'atelier face au Stade Municipal.`,
        },
      ]}
    >
      <ConnexionForm />
    </AuthShell>
  );
}
