import type { Metadata } from "next";
import { AuthShell } from "@/components/public/auth/auth-shell";
import { ReinitialisationForm } from "@/components/public/auth/reinitialisation-form";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description:
    "Réinitialisez le mot de passe de votre compte Garages CPS Maroua à l'aide de votre e-mail et de votre numéro de téléphone enregistré.",
  robots: { index: false, follow: true },
};

export default function MotDePasseOubliePage() {
  return (
    <AuthShell
      titre={<>Retrouver l&apos;accès.</>}
      titreCarte="Mot de passe oublié"
      faits={[
        {
          cle: "Vérification",
          valeur:
            "Votre e-mail et le numéro de téléphone enregistré sur le compte suffisent à vérifier votre identité.",
        },
        {
          cle: "Validité",
          valeur:
            "La vérification ouvre une fenêtre de 20 minutes pour choisir un nouveau mot de passe.",
        },
        {
          cle: "Sécurité",
          valeur:
            "Le personnel de l'atelier peut aussi réinitialiser votre mot de passe si vous n'avez plus accès à ces informations.",
        },
      ]}
    >
      <ReinitialisationForm />
    </AuthShell>
  );
}
