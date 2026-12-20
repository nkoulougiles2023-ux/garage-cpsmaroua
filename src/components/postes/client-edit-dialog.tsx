"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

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
import { modifierClient } from "@/lib/actions/clients";
import { nomClient } from "@/lib/utils/nom-client";

export type ClientEditable = {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string | null;
  adresse: string | null;
};

export function ClientEditDialog({
  client,
  onUpdated,
  redirectAfterSave,
}: {
  client: ClientEditable;
  onUpdated?: (client: ClientEditable) => void;
  redirectAfterSave?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState({
    nom: client.nom,
    prenom: client.prenom,
    telephone: client.telephone,
    email: client.email ?? "",
    adresse: client.adresse ?? "",
  });

  function maj(champ: keyof typeof form, valeur: string) {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
  }

  async function valider(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreurs({});
    setEnCours(true);
    try {
      const resultat = await modifierClient(client.id, form);
      if ("error" in resultat && resultat.error) {
        if (typeof resultat.error === "string") {
          toast.error(resultat.error);
        } else {
          setErreurs(resultat.error as Record<string, string[]>);
        }
        return;
      }
      toast.success("Données du client mises à jour.");
      onUpdated?.({
        id: client.id,
        nom: form.nom,
        prenom: form.prenom,
        telephone: form.telephone,
        email: form.email || null,
        adresse: form.adresse || null,
      });
      setOuvert(false);
      if (redirectAfterSave) {
        // Recharge le poste sur la section clients : les données serveur sont
        // relues après la transaction, sans risque de liste en cache.
        window.location.assign(redirectAfterSave);
      }
    } catch {
      toast.error("Mise à jour du client impossible.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Dialog open={ouvert} onOpenChange={setOuvert}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Pencil className="h-3.5 w-3.5" />
        Modifier
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mettre à jour le client</DialogTitle>
          <DialogDescription>
            Corrigez les coordonnées de {nomClient(client)}. Les fiches d&apos;enregistrement
            et d&apos;expertise du client sont synchronisées ; les documents déjà imprimés restent
            inchangés.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={valider} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`client-nom-${client.id}`}>Nom *</Label>
              <Input
                id={`client-nom-${client.id}`}
                value={form.nom}
                onChange={(e) => maj("nom", e.target.value)}
                required
              />
              {erreurs.nom && <p className="text-xs text-destructive">{erreurs.nom[0]}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`client-prenom-${client.id}`}>Prénom</Label>
              <Input
                id={`client-prenom-${client.id}`}
                value={form.prenom}
                onChange={(e) => maj("prenom", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`client-tel-${client.id}`}>Téléphone *</Label>
              <Input
                id={`client-tel-${client.id}`}
                type="tel"
                value={form.telephone}
                onChange={(e) => maj("telephone", e.target.value)}
                required
              />
              {erreurs.telephone && (
                <p className="text-xs text-destructive">{erreurs.telephone[0]}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`client-email-${client.id}`}>E-mail</Label>
              <Input
                id={`client-email-${client.id}`}
                type="email"
                value={form.email}
                onChange={(e) => maj("email", e.target.value)}
              />
              {erreurs.email && <p className="text-xs text-destructive">{erreurs.email[0]}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`client-adresse-${client.id}`}>Adresse</Label>
              <Input
                id={`client-adresse-${client.id}`}
                value={form.adresse}
                onChange={(e) => maj("adresse", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={enCours}>
              {enCours ? "Enregistrement…" : "Enregistrer les modifications"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
