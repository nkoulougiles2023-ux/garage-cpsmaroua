"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reinitialiserMotDePasseUtilisateur } from "@/lib/actions/users";

export function ResetPasswordDialog({
  userId,
  userName,
}: {
  userId: string;
  userName: string;
}) {
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function valider(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setEnCours(true);
    try {
      const resultat = await reinitialiserMotDePasseUtilisateur(userId, { motDePasse });
      if ("error" in resultat && resultat.error) {
        toast.error(String(resultat.error));
        return;
      }
      toast.success(`Mot de passe de ${userName} réinitialisé.`);
      setMotDePasse("");
      setOuvert(false);
      router.refresh();
    } catch {
      toast.error("Réinitialisation impossible.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Dialog open={ouvert} onOpenChange={setOuvert}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <KeyRound className="h-3.5 w-3.5" />
        Mot de passe
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Réinitialiser le mot de passe</DialogTitle>
          <DialogDescription>
            Définissez un nouveau mot de passe pour {userName}. Communiquez-le à la
            personne concernée : elle pourra le changer depuis « Mon compte ».
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={valider} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor={`mdp-${userId}`}>Nouveau mot de passe</Label>
            <Input
              id={`mdp-${userId}`}
              type="text"
              value={motDePasse}
              onChange={(evenement) => setMotDePasse(evenement.target.value)}
              placeholder="8 caractères minimum, lettres + chiffres"
              required
            />
          </div>
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={enCours}>
              {enCours ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
