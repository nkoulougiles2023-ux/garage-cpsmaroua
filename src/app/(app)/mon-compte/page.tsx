import Link from "next/link";
import { requireAuth } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyRound, LogIn, Mail, Phone, ShieldCheck, UserCircle } from "lucide-react";
import { ChangePasswordForm } from "./change-password-form";

export const dynamic = "force-dynamic";

const roleLabels: Record<string, string> = {
  ADMIN: "Administrateur",
  RECEPTIONNISTE: "Réceptionniste",
  MAGASINIER: "Magasinier",
  CONTROLEUR: "Contrôleur",
  CLIENT: "Client",
};

export default async function MonComptePage() {
  const session = await requireAuth();
  const userId = (session.user as { id?: string } | undefined)?.id;

  const utilisateur = userId
    ? await db.user.findUnique({
        where: { id: userId },
        select: {
          nom: true,
          prenom: true,
          email: true,
          telephone: true,
          role: true,
          isActive: true,
          createdAt: true,
          client: { select: { telephone: true, email: true } },
        },
      })
    : null;

  if (!utilisateur) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Mon compte</h1>
        <p className="text-sm text-muted-foreground">
          Compte introuvable. Déconnectez-vous puis reconnectez-vous.
        </p>
      </div>
    );
  }

  const telephone = utilisateur.telephone ?? utilisateur.client?.telephone ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserCircle className="h-6 w-6" />
          <div>
            <h1 className="text-2xl font-bold">Mon compte</h1>
            <p className="text-sm text-muted-foreground">
              Informations de connexion et mot de passe.
            </p>
          </div>
        </div>
        <Badge variant={utilisateur.isActive ? "default" : "destructive"}>
          {utilisateur.isActive ? "Compte actif" : "Compte désactivé"}
        </Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Identité</CardTitle>
            <CardDescription>
              Ces informations sont utilisées pour le suivi de vos véhicules et la
              facturation. Pour les modifier, contactez l&apos;administrateur de
              l&apos;atelier.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b pb-2">
              <span className="text-muted-foreground">Nom complet</span>
              <span className="font-medium">
                {utilisateur.prenom} {utilisateur.nom}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b pb-2">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Mail className="h-3.5 w-3.5" /> E-mail
              </span>
              <span className="font-medium">{utilisateur.email}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b pb-2">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Phone className="h-3.5 w-3.5" /> Téléphone
              </span>
              <span className="font-medium">{telephone}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b pb-2">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" /> Rôle
              </span>
              <Badge variant="outline">{roleLabels[utilisateur.role] ?? utilisateur.role}</Badge>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Compte créé le</span>
              <span className="font-medium">
                {new Intl.DateTimeFormat("fr-FR", {
                  dateStyle: "long",
                  timeZone: "Africa/Douala",
                }).format(utilisateur.createdAt)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="h-4 w-4" />
              Mot de passe
            </CardTitle>
            <CardDescription>
              Choisissez un mot de passe d&apos;au moins 8 caractères, avec une lettre et
              un chiffre. Il remplace immédiatement l&apos;ancien.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Mot de passe oublié</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Déconnectez-vous, puis utilisez la page{" "}
            <Link href="/mot-de-passe-oublie" className="underline underline-offset-4">
              Mot de passe oublié
            </Link>{" "}
            : votre e-mail et le numéro de téléphone enregistré suffisent pour choisir un
            nouveau mot de passe.
          </p>
          <p>
            Si vous n&apos;avez plus accès à ces informations, l&apos;administrateur peut
            réinitialiser votre mot de passe depuis la page Utilisateurs.
          </p>
          <Link href="/connexion" className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
            <LogIn className="h-3.5 w-3.5" />
            Aller à la page de connexion
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
