"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { changerMotDePasse } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ChangePasswordForm() {
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [voir, setVoir] = useState(false);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [enCours, setEnCours] = useState(false);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setChamps({});
    setEnCours(true);
    try {
      const resultat = await changerMotDePasse({ actuel, nouveau, confirmation });
      if (resultat.ok) {
        toast.success(resultat.message);
        setActuel("");
        setNouveau("");
        setConfirmation("");
      } else {
        toast.error(resultat.message);
        setChamps(resultat.champs ?? {});
      }
    } catch {
      toast.error("Modification impossible pour le moment.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <form onSubmit={envoyer} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="actuel">Mot de passe actuel</Label>
        <Input
          id="actuel"
          type="password"
          autoComplete="current-password"
          value={actuel}
          onChange={(evenement) => setActuel(evenement.target.value)}
          aria-invalid={Boolean(champs.actuel)}
          required
        />
        {champs.actuel && <p className="text-xs text-destructive">{champs.actuel}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="nouveau">Nouveau mot de passe</Label>
        <div className="relative">
          <Input
            id="nouveau"
            type={voir ? "text" : "password"}
            autoComplete="new-password"
            value={nouveau}
            onChange={(evenement) => setNouveau(evenement.target.value)}
            aria-invalid={Boolean(champs.nouveau)}
            className="pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setVoir((valeur) => !valeur)}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {voir ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          8 caractères minimum, avec au moins une lettre et un chiffre.
        </p>
        {champs.nouveau && <p className="text-xs text-destructive">{champs.nouveau}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmation">Confirmer le nouveau mot de passe</Label>
        <Input
          id="confirmation"
          type={voir ? "text" : "password"}
          autoComplete="new-password"
          value={confirmation}
          onChange={(evenement) => setConfirmation(evenement.target.value)}
          aria-invalid={Boolean(champs.confirmation)}
          required
        />
        {champs.confirmation && (
          <p className="text-xs text-destructive">{champs.confirmation}</p>
        )}
      </div>

      <Button type="submit" disabled={enCours}>
        {enCours ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Enregistrement…
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Modifier mon mot de passe
          </>
        )}
      </Button>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" />
        Votre mot de passe est stocké haché ; personne à l&apos;atelier ne peut le lire.
      </p>
    </form>
  );
}
