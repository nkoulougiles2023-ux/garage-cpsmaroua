"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BadgeCheck, Search, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  enregistrerProfilFacturation,
  type ProfilFacturationClient,
} from "@/lib/actions/facturation-profils";

const TYPES_CLIENT = [
  { value: "PARTICULIER", label: "Particulier" },
  { value: "ENTREPRISE", label: "Entreprise" },
  { value: "ONG", label: "ONG / organisation" },
  { value: "ADMINISTRATION", label: "Administration" },
];

const MODELES = [
  { value: "STANDARD", label: "Facture standard" },
  { value: "PROFORMA", label: "Facture proforma" },
];

const RETENUES = [
  { value: "0", label: "Aucune retenue" },
  { value: "2.2|AIR", label: "AIR — 2,2 %" },
  { value: "5.5|AIR", label: "AIR — 5,5 %" },
  { value: "2.2|IR", label: "IR — 2,2 %" },
  { value: "5.5|IR", label: "IR — 5,5 %" },
];

const NUMEROS_MODELES = [
  "{seq3}/{prefixe}/CPS/{yy}",
  "{seq4}/{prefixe}/CPS/{yyyy}",
  "{prefixe}/{seq3}/CPS/{yy}",
  "FAC-{yyyy}-{seq3}",
];

/**
 * Modèles prédéfinis validés avec la direction (factures scannées).
 * Ils remplissent le formulaire ; il reste à vérifier puis enregistrer.
 */
const PRESETS: { id: string; label: string; valeurs: Partial<FormState> }[] = [
  {
    id: "particulier",
    label: "Particulier — facture standard (sans TVA)",
    valeurs: {
      typeClient: "PARTICULIER",
      modeleFacture: "STANDARD",
      prefixeFacture: "",
      modeleNumero: "",
      doitMentions: "",
      tvaPourcent: "0",
      retenue: "0",
      afficherServices: false,
      modePaiement: "",
      delaiPaiement: "",
      garantie: "",
      attestationServicesFaits: false,
      afficherDetail: true,
    },
  },
  {
    id: "olam",
    label: "OLAM — AIR 5,5 % + mentions DOIT",
    valeurs: {
      typeClient: "ENTREPRISE",
      modeleFacture: "STANDARD",
      prefixeFacture: "OLAM",
      modeleNumero: "{seq3}/{prefixe}/CPS/{yy}",
      doitMentions:
        "DOIT : OLAM CAMEROUN SA\nRC.DLA/1995/B/014347\nCC.M059500001389L\nN° STATISTIQUE : 7844101S 1U\nCAPITAL : 200 000 000 FCFA",
      tvaPourcent: "0",
      retenue: "5.5|AIR",
      afficherServices: false,
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "cfao",
    label: "CFAO Mobility — IR 2,2 % + services rendus",
    valeurs: {
      typeClient: "ENTREPRISE",
      modeleFacture: "STANDARD",
      prefixeFacture: "CFAO",
      modeleNumero: "{seq3}/{prefixe}/CPS/{yy}",
      doitMentions:
        "DOIT À : CFAO MOBILITY CAMEROON\nBP : 211217 BONABERI\nNIU : M09710000634G\nRC : RC/DLA/1987/B/04060",
      tvaPourcent: "0",
      retenue: "2.2|IR",
      afficherServices: true,
      modePaiement: "Virement bancaire / Orange Money / Cash",
      delaiPaiement: "1 mois",
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "fne",
    label: "FNE — TVA 19,25 % + IR 5,5 %",
    valeurs: {
      typeClient: "ENTREPRISE",
      modeleFacture: "STANDARD",
      prefixeFacture: "FNE",
      modeleNumero: "{seq4}/CPS/{prefixe}/{yy}",
      doitMentions: "DOIT : FNE (Fonds National de l'Emploi)\nRC : à compléter\nNIU : à compléter",
      tvaPourcent: "19.25",
      retenue: "5.5|IR",
      afficherServices: true,
      modePaiement: "Virement bancaire",
      delaiPaiement: "1 mois",
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "feicom",
    label: "FEICOM — TVA 19,25 % + AIR 5,5 %",
    valeurs: {
      typeClient: "ADMINISTRATION",
      modeleFacture: "STANDARD",
      prefixeFacture: "FEICOM",
      modeleNumero: "{seq4}/{prefixe}/CPS/{yy}",
      doitMentions: "DOIT : FEICOM\nRC : à compléter\nNIU : à compléter",
      tvaPourcent: "19.25",
      retenue: "5.5|AIR",
      afficherServices: true,
      modePaiement: "Virement bancaire",
      delaiPaiement: "1 mois",
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "ocha-pam",
    label: "OCHA / PAM — proforma + AIR 2,2 % + services rendus",
    valeurs: {
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "OCHA",
      modeleNumero: "{seq3}/{prefixe}/CPS/{yy}",
      doitMentions: "",
      tvaPourcent: "0",
      retenue: "2.2|AIR",
      afficherServices: true,
      modePaiement: "Virement bancaire / Orange Money / Cash",
      delaiPaiement: "1 mois",
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "ong-proforma",
    label: "ONG / organisation — proforma (OIM, PNUD, ACMS, JHPIEGO…)",
    valeurs: {
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "",
      modeleNumero: "{seq3}/CPS/{yy}",
      doitMentions: "",
      tvaPourcent: "0",
      retenue: "0",
      afficherServices: false,
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
  {
    id: "acf",
    label: "ACF — proforma + attestation de services faits",
    valeurs: {
      typeClient: "ONG",
      modeleFacture: "PROFORMA",
      prefixeFacture: "ACF",
      modeleNumero: "{seq3}/{prefixe}/CPS/{yy}",
      doitMentions: "",
      tvaPourcent: "0",
      retenue: "0",
      afficherServices: false,
      garantie: "Garantie batterie : 6 mois",
      afficherDetail: true,
      attestationServicesFaits: true,
    },
  },
  {
    id: "cicr-cima",
    label: "CICR / CIMA — facture standard sans TVA ni retenue",
    valeurs: {
      typeClient: "ENTREPRISE",
      modeleFacture: "STANDARD",
      prefixeFacture: "",
      modeleNumero: "{seq3}/CPS/{yy}",
      doitMentions: "",
      tvaPourcent: "0",
      retenue: "0",
      afficherServices: false,
      afficherDetail: true,
      attestationServicesFaits: false,
    },
  },
];

type FormState = {
  typeClient: string;
  modeleFacture: string;
  prefixeFacture: string;
  modeleNumero: string;
  doitMentions: string;
  tvaPourcent: string;
  retenue: string;
  modePaiement: string;
  delaiPaiement: string;
  garantie: string;
  afficherServices: boolean;
  attestationServicesFaits: boolean;
  afficherDetail: boolean;
};

function etatDepuisClient(c: ProfilFacturationClient): FormState {
  return {
    typeClient: c.typeClient,
    modeleFacture: c.modeleFacture,
    prefixeFacture: c.prefixeFacture ?? "",
    modeleNumero: c.modeleNumero ?? "",
    doitMentions: c.doitMentions ?? "",
    tvaPourcent: String(c.tvaPourcent ?? 0),
    retenue: c.retenuePourcent ? `${c.retenuePourcent}|${c.libelleRetenue ?? "IR"}` : "0",
    modePaiement: c.modePaiement ?? "",
    delaiPaiement: c.delaiPaiement ?? "",
    garantie: c.garantie ?? "",
    afficherServices: c.afficherServices,
    attestationServicesFaits: c.attestationServicesFaits,
    afficherDetail: c.afficherDetail,
  };
}

const LIBELLE_TYPE: Record<string, string> = Object.fromEntries(
  TYPES_CLIENT.map((t) => [t.value, t.label])
);

export function ProfilsFacturation({ clients }: { clients: ProfilFacturationClient[] }) {
  const router = useRouter();
  const [recherche, setRecherche] = React.useState("");
  const [clientOuvert, setClientOuvert] = React.useState<ProfilFacturationClient | null>(null);
  const [form, setForm] = React.useState<FormState | null>(null);
  const [presetChoisi, setPresetChoisi] = React.useState("");
  const [enCours, setEnCours] = React.useState(false);
  const [erreur, setErreur] = React.useState<string | null>(null);

  const filtres = clients.filter((c) =>
    `${c.prenom} ${c.nom} ${c.telephone}`.toLowerCase().includes(recherche.toLowerCase())
  );

  function ouvrir(client: ProfilFacturationClient) {
    setClientOuvert(client);
    setForm(etatDepuisClient(client));
    setPresetChoisi("");
    setErreur(null);
  }

  function appliquerPreset(id: string) {
    setPresetChoisi(id);
    const preset = PRESETS.find((p) => p.id === id);
    if (preset) {
      setForm((f) => (f ? { ...f, ...preset.valeurs } : f));
    }
  }

  function maj<K extends keyof FormState>(cle: K, valeur: FormState[K]) {
    setForm((f) => (f ? { ...f, [cle]: valeur } : f));
  }

  async function enregistrer() {
    if (!clientOuvert || !form) return;
    const [retenuePourcent, libelleRetenue] = form.retenue.split("|");
    setEnCours(true);
    setErreur(null);
    try {
      const resultat = await enregistrerProfilFacturation(clientOuvert.id, {
        ...form,
        retenuePourcent: Number(retenuePourcent),
        libelleRetenue: libelleRetenue ?? "",
        tvaPourcent: Number(form.tvaPourcent),
      });
      if (resultat && "error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      toast.success("Profil de facturation enregistré.");
      setClientOuvert(null);
      setForm(null);
      router.refresh();
    } catch {
      setErreur("Enregistrement impossible (erreur inattendue).");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Rechercher un client (nom, téléphone)…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        <span className="text-sm text-muted-foreground">{filtres.length} client(s)</span>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left">
            <tr>
              <th className="px-3 py-2">Client</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Modèle</th>
              <th className="px-3 py-2">Numérotation</th>
              <th className="px-3 py-2">TVA / Retenue</th>
              <th className="px-3 py-2">Documents</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtres.map((client) => (
              <tr key={client.id} className="border-t align-top">
                <td className="px-3 py-2">
                  <p className="font-medium">
                    {client.prenom} {client.nom}
                  </p>
                  <p className="text-xs text-muted-foreground">{client.telephone}</p>
                </td>
                <td className="px-3 py-2">{LIBELLE_TYPE[client.typeClient] ?? client.typeClient}</td>
                <td className="px-3 py-2">
                  {client.modeleFacture === "PROFORMA" ? "Proforma" : "Standard"}
                </td>
                <td className="px-3 py-2">
                  {client.prefixeFacture ? (
                    <>
                      <span className="font-mono text-xs">{client.modeleNumero}</span>
                      <br />
                      <span className="text-xs text-muted-foreground">
                        compteur : {client.compteurFacture}
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Global (FAC-AAAA-NNN)</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  {client.tvaPourcent ? `TVA ${client.tvaPourcent}%` : "Sans TVA"}
                  {client.retenuePourcent
                    ? ` · ${client.libelleRetenue ?? "IR"} ${client.retenuePourcent}%`
                    : ""}
                </td>
                <td className="px-3 py-2 text-xs">
                  {client.afficherServices && <div>Bloc services rendus</div>}
                  {client.attestationServicesFaits && <div>Attestation de services faits</div>}
                  {!client.afficherDetail && <div>Détail masqué</div>}
                  {!client.afficherServices && !client.attestationServicesFaits && client.afficherDetail && (
                    <span className="text-muted-foreground">Facture de base</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <Dialog
                    open={clientOuvert?.id === client.id}
                    onOpenChange={(ouvert) => {
                      if (!ouvert) {
                        setClientOuvert(null);
                        setForm(null);
                      }
                    }}
                  >
                    <DialogTrigger render={<Button variant="outline" size="sm" onClick={() => ouvrir(client)} />}>
                      <Settings2 className="mr-1 h-4 w-4" />
                      Configurer
                    </DialogTrigger>
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>
                          Modèle de facturation — {client.prenom} {client.nom}
                        </DialogTitle>
                      </DialogHeader>

                      {form && (
                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-2 rounded-md border border-blue-200 bg-blue-50 p-3">
                            <Label className="text-blue-900">Modèle prédéfini (validé avec la direction)</Label>
                            <div className="flex flex-wrap items-end gap-2">
                              <select
                                className="h-9 min-w-0 flex-1 rounded-md border border-input bg-white px-3 text-sm"
                                value={presetChoisi}
                                onChange={(e) => appliquerPreset(e.target.value)}
                              >
                                <option value="">Choisir un modèle…</option>
                                {PRESETS.map((p) => (
                                  <option key={p.id} value={p.id}>{p.label}</option>
                                ))}
                              </select>
                              <span className="text-xs text-blue-800">
                                Remplit les champs ; vérifier puis enregistrer.
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <Label>Type de client</Label>
                              <select
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={form.typeClient}
                                onChange={(e) => maj("typeClient", e.target.value)}
                              >
                                {TYPES_CLIENT.map((t) => (
                                  <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label>Document à produire</Label>
                              <select
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={form.modeleFacture}
                                onChange={(e) => maj("modeleFacture", e.target.value)}
                              >
                                {MODELES.map((m) => (
                                  <option key={m.value} value={m.value}>{m.label}</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label>Préfixe de facture (client)</Label>
                              <Input
                                placeholder="OLAM, ACF, OCHA…"
                                value={form.prefixeFacture}
                                onChange={(e) => maj("prefixeFacture", e.target.value)}
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label>Modèle de numéro</Label>
                              <Input
                                list="numeros-modeles"
                                placeholder="{seq3}/{prefixe}/CPS/{yy}"
                                value={form.modeleNumero}
                                onChange={(e) => maj("modeleNumero", e.target.value)}
                              />
                              <datalist id="numeros-modeles">
                                {NUMEROS_MODELES.map((m) => (
                                  <option key={m} value={m} />
                                ))}
                              </datalist>
                              <p className="text-xs text-muted-foreground">
                                Jetons : {"{seq}"}, {"{seq3}"}, {"{seq4}"}, {"{prefixe}"}, {"{yy}"},{" "}
                                {"{yyyy}"}. Compteur propre au client.
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <Label>TVA</Label>
                              <select
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={form.tvaPourcent}
                                onChange={(e) => maj("tvaPourcent", e.target.value)}
                              >
                                <option value="0">Aucune TVA</option>
                                <option value="19.25">TVA 19,25 %</option>
                              </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label>Retenue AIR / IR</Label>
                              <select
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                value={form.retenue}
                                onChange={(e) => maj("retenue", e.target.value)}
                              >
                                {RETENUES.map((r) => (
                                  <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <Label>Mentions « DOIT » (RC, NIU, statistique, capital…)</Label>
                            <textarea
                              className="min-h-24 rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                              placeholder={"DOIT : OLAM CAMEROUN SA\nRC.DLA/1995/B/014347\nN° STATISTIQUE : 7844101S\nCAPITAL : 200 000 000 FCFA"}
                              value={form.doitMentions}
                              onChange={(e) => maj("doitMentions", e.target.value)}
                            />
                          </div>

                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={form.afficherServices}
                              onChange={(e) => maj("afficherServices", e.target.checked)}
                            />
                            Afficher le bloc « Informations sur les services rendus »
                          </label>
                          {form.afficherServices && (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-1.5">
                                <Label>Mode de paiement</Label>
                                <Input
                                  placeholder="Virement bancaire / Orange Money / Cash"
                                  value={form.modePaiement}
                                  onChange={(e) => maj("modePaiement", e.target.value)}
                                />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label>Délai de paiement</Label>
                                <Input
                                  placeholder="1 mois"
                                  value={form.delaiPaiement}
                                  onChange={(e) => maj("delaiPaiement", e.target.value)}
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col gap-1.5">
                            <Label>Garantie / mention bas de facture</Label>
                            <Input
                              placeholder="Garantie batterie : 6 mois"
                              value={form.garantie}
                              onChange={(e) => maj("garantie", e.target.value)}
                            />
                          </div>

                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={form.afficherDetail}
                              onChange={(e) => maj("afficherDetail", e.target.checked)}
                            />
                            Afficher le détail des pièces et de la main-d&apos;œuvre
                          </label>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={form.attestationServicesFaits}
                              onChange={(e) => maj("attestationServicesFaits", e.target.checked)}
                            />
                            Prévoir aussi une <b>attestation de services faits</b> (sociétés qui l&apos;exigent)
                          </label>

                          {erreur && (
                            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                              {erreur}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="-mx-4 -mb-4 flex justify-end gap-2 rounded-b-xl border-t bg-muted/50 p-4">
                        <Button variant="ghost" onClick={() => setClientOuvert(null)} disabled={enCours}>
                          Annuler
                        </Button>
                        <Button onClick={enregistrer} disabled={enCours}>
                          <BadgeCheck className="mr-1 h-4 w-4" />
                          {enCours ? "Enregistrement…" : "Enregistrer le profil"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </td>
              </tr>
            ))}
            {filtres.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  Aucun client trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
