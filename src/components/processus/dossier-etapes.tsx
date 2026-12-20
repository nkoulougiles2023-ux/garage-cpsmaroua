"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Download, FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  accepterDevis,
  enregistrerBonCommande,
  enregistrerBordereau,
  enregistrerDevis,
  facturerDossier,
  genererProforma,
  validerProforma,
} from "@/lib/actions/processus";

const selectClass = "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";
const TYPES = [
  ["PIECE", "Pièce"],
  ["MAIN_OEUVRE", "Main-d'œuvre"],
  ["FOURNITURE", "Fourniture"],
  ["SERVICE", "Service"],
];

type Ligne = {
  type: string;
  designation: string;
  reference: string;
  quantite: string;
  prixUnitaire: string;
  heures: string;
};

function ligneVide(): Ligne {
  return { type: "PIECE", designation: "", reference: "", quantite: "1", prixUnitaire: "0", heures: "" };
}

type LigneBon = {
  type: string;
  designation: string;
  reference: string;
  quantite: string;
  unite: string;
  prixUnitaire: string;
};

function ligneBonVide(): LigneBon {
  return { type: "PIECE", designation: "", reference: "", quantite: "1", unite: "UNIT", prixUnitaire: "0" };
}

function lignesBonInitiales(bon: any, devis: any): LigneBon[] {
  if (Array.isArray(bon?.lignes) && bon.lignes.length) {
    return bon.lignes.map((l: any) => ({
      type: String(l.type ?? "PIECE"),
      designation: String(l.designation ?? ""),
      reference: String(l.reference ?? ""),
      quantite: String(Number(l.quantite ?? 1)),
      unite: String(l.unite ?? "UNIT"),
      prixUnitaire: String(Number(l.prixUnitaire ?? 0)),
    }));
  }
  if (devis?.lignes?.length) {
    return devis.lignes.map((l: any) => ({
      type: String(l.type ?? "PIECE"),
      designation: String(l.designation ?? ""),
      reference: String(l.reference ?? ""),
      quantite: String(Number(l.quantite ?? 1)),
      unite: String(l.unite ?? "UNIT"),
      prixUnitaire: String(Number(l.prixUnitaire ?? 0)),
    }));
  }
  if (bon && (bon.designation || bon.reference || bon.coutUnitaire)) {
    return [
      {
        type: "PIECE",
        designation: String(bon.designation || bon.objet || ""),
        reference: String(bon.reference ?? ""),
        quantite: String(Number(bon.quantite ?? 1)),
        unite: String(bon.unite ?? "UNIT"),
        prixUnitaire: String(Number(bon.coutUnitaire ?? 0)),
      },
    ];
  }
  return [ligneBonVide()];
}

function lignesInitiales(devis: any): Ligne[] {
  if (devis?.lignes?.length) {
    return devis.lignes.map((l: any) => ({
      type: l.type,
      designation: l.designation,
      reference: l.reference ?? "",
      quantite: String(Number(l.quantite)),
      prixUnitaire: String(l.prixUnitaire),
      heures: l.heures ? String(Number(l.heures)) : "",
    }));
  }
  return [ligneVide()];
}

export function DossierEtapes({ dossier, actions, ongletActif }: { dossier: any; actions?: Record<string, boolean>; ongletActif?: string }) {
  const peut = (cle: string) => actions?.[cle] !== false;
  const afficher = (onglet: string) => !ongletActif || ongletActif === onglet;
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const devis = dossier.devis;
  const bon = dossier.bonsCommande?.[0];
  const facture = dossier.facture;
  const bordereau = dossier.bordereauLivraison;
  const etape = String(dossier.etape);
  const devisAccepte = devis?.statut === "ACCEPTE";
  const picklists = dossier.picklists ?? [];
  const picklistsValides = picklists.filter((pk: any) => pk.statut === "SIGNE" || pk.statut === "DELIVRE");
  const [editionDevis, setEditionDevis] = useState(!devis);
  const [lignes, setLignes] = useState<Ligne[]>(lignesInitiales(devis));
  const [devisObjet, setDevisObjet] = useState(devis?.objet ?? "");
  const [devisConditions, setDevisConditions] = useState(devis?.conditions ?? "");

  const [bc, setBc] = useState({
    numero: bon?.numero ?? "",
    dateBon: bon?.dateBon ? String(bon.dateBon).slice(0, 10) : new Date().toISOString().slice(0, 10),
    source: bon?.source ?? "PRESENTIEL",
    montant: String(bon?.montant ?? devis?.netAPayer ?? 0),
    objet: bon?.objet ?? devis?.objet ?? "",
    notes: bon?.notes ?? "",
    codeFournisseur: bon?.codeFournisseur ?? "",
    codeMagasin: bon?.codeMagasin ?? "",
    utilisateur: bon?.utilisateur ?? "",
    numeroORClient: bon?.numeroORClient ?? "",
    vin: bon?.vin ?? dossier.vehicle?.numeroChassis ?? "",
    immatriculation: bon?.immatriculation ?? dossier.vehicle?.matricule ?? "",
    adresseLivraison: bon?.adresseLivraison ?? dossier.vehicle?.client?.adresse ?? "",
    reference: bon?.reference ?? "",
    designation: bon?.designation ?? devis?.objet ?? "",
    quantite: bon?.quantite ? String(Number(bon.quantite)) : "1",
    unite: bon?.unite ?? "UNIT",
    coutUnitaire: bon?.coutUnitaire ? String(bon.coutUnitaire) : "",
    montantHT: bon?.montantHT ? String(bon.montantHT) : "",
    montantTVA: bon?.montantTVA ? String(bon.montantTVA) : "",
    montantTTC: bon?.montantTTC ? String(bon.montantTTC) : String(devis?.netAPayer ?? ""),
    dateSignature: bon?.dateSignature ? String(bon.dateSignature).slice(0, 10) : "",
  });
  const [bcFichier, setBcFichier] = useState<{ nom: string; type: string; data: string } | null>(null);
  const [editionBon, setEditionBon] = useState(false);
  const [bcFichierErreur, setBcFichierErreur] = useState<string | null>(null);
  const [lignesBon, setLignesBon] = useState<LigneBon[]>(() => lignesBonInitiales(bon, devis));

  const [bl, setBl] = useState({
    dateLivraison: new Date().toISOString().slice(0, 10),
    service: bordereau?.service ?? dossier.serviceDorigine ?? dossier.ficheEnregistrement?.service ?? "",
    clientNom: bordereau?.clientNom ?? `${dossier.vehicle?.client?.prenom ?? ""} ${dossier.vehicle?.client?.nom ?? ""}`.trim(),
    livrePar: bordereau?.livrePar ?? "",
    observation: bordereau?.observation ?? "Après réparation nous avons rien remarqué comme défaut.",
  });

  const totalHT = lignes.reduce((somme, ligne) => {
    const q = Number(ligne.quantite) || 0;
    const p = Number(ligne.prixUnitaire) || 0;
    return somme + Math.round(q * p);
  }, 0);
  const totalHTBon = lignesBon.reduce((somme, ligne) => {
    const q = Number(ligne.quantite) || 0;
    const p = Number(ligne.prixUnitaire) || 0;
    return somme + Math.round(q * p);
  }, 0);
  const totalTTCBon = totalHTBon + Math.max(0, Math.round(Number(bc.montantTVA) || 0));

  function majLigne(index: number, champ: keyof Ligne, valeur: string) {
    setLignes((prev) => prev.map((ligne, i) => (i === index ? { ...ligne, [champ]: valeur } : ligne)));
  }

  function rafraichir() {
    router.refresh();
    window.setTimeout(() => window.location.reload(), 400);
  }

  function soumettreDevis() {
    if (!lignes.some((l) => l.designation.trim())) {
      toast.error("Ajoutez au moins une ligne avec une désignation.");
      return;
    }
    demarrer(async () => {
      const resultat = await enregistrerDevis(dossier.id, {
        lignes,
        objet: devisObjet,
        conditions: devisConditions,
        tvaPourcent: dossier.vehicle?.client?.tvaPourcent ?? 0,
        retenuePourcent: dossier.vehicle?.client?.retenuePourcent ?? 0,
        libelleRetenue: dossier.vehicle?.client?.libelleRetenue ?? "IR",
      });
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Devis enregistré.");
      setEditionDevis(false);
      rafraichir();
    });
  }

  function accepter() {
    demarrer(async () => {
      const resultat = await accepterDevis(dossier.id);
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Devis accepté — bon de commande attendu.");
      rafraichir();
    });
  }

  function lireBcFichier(fichier: File | null) {
    setBcFichierErreur(null);
    if (!fichier) return;
    if (fichier.size > 8 * 1024 * 1024) {
      setBcFichierErreur("Le fichier doit faire moins de 8 Mo.");
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => {
      const data = typeof lecteur.result === "string" ? lecteur.result : null;
      if (!data) {
        setBcFichierErreur("Lecture du fichier impossible.");
        return;
      }
      setBcFichier({ nom: fichier.name, type: fichier.type, data });
    };
    lecteur.onerror = () => setBcFichierErreur("Lecture du fichier impossible.");
    lecteur.readAsDataURL(fichier);
  }

  function soumettreBon() {
    const lignesValides = lignesBon.filter((l) => l.designation.trim());
    if (lignesValides.length === 0) {
      toast.error("Ajoutez au moins une ligne de travaux ou de pièce au bon de commande.");
      return;
    }
    const montantHT = lignesValides.reduce(
      (somme, l) => somme + Math.round((Number(l.quantite) || 0) * (Number(l.prixUnitaire) || 0)),
      0,
    );
    const montantTVA = Math.max(0, Math.round(Number(bc.montantTVA) || 0));
    const montantTTC = montantHT + montantTVA;
    demarrer(async () => {
      const resultat = await enregistrerBonCommande(dossier.id, {
        ...bc,
        numero: bc.numero.trim() || undefined,
        lignes: lignesValides.map((l) => ({
          type: l.type,
          designation: l.designation.trim(),
          reference: l.reference.trim() || null,
          quantite: Number(l.quantite) || 0,
          unite: l.unite.trim() || "UNIT",
          prixUnitaire: Number(l.prixUnitaire) || 0,
        })),
        montantHT,
        montantTVA,
        montantTTC,
        montant: montantTTC,
        fichierNom: bcFichier?.nom,
        fichierType: bcFichier?.type,
        fichierData: bcFichier?.data,
      });
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      if ("data" in resultat && resultat.data?.devisCree) {
        toast.success("Bon de commande enregistré — devis client validé créé.");
      } else {
        toast.success("Bon de commande enregistré — devis client validé mis à jour.");
      }
      setEditionBon(false);
      rafraichir();
    });
  }

  function majLigneBon(index: number, champ: keyof LigneBon, valeur: string) {
    setLignesBon((prev) => prev.map((ligne, i) => (i === index ? { ...ligne, [champ]: valeur } : ligne)));
  }

  function generer() {
    demarrer(async () => {
      const resultat = await genererProforma(dossier.id);
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Proforma générée.");
      rafraichir();
    });
  }

  function valider() {
    demarrer(async () => {
      const resultat = await validerProforma(dossier.id);
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Proforma validée — travaux autorisés.");
      rafraichir();
    });
  }

  function facturer() {
    demarrer(async () => {
      const resultat = await facturerDossier(dossier.id);
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Facture finale générée.");
      rafraichir();
    });
  }

  function soumettreBl() {
    demarrer(async () => {
      const resultat = await enregistrerBordereau(dossier.id, {
        ...bl,
      });
      if ("error" in resultat && resultat.error) { toast.error(String(resultat.error)); return; }
      toast.success("Bordereau de livraison enregistré.");
      rafraichir();
    });
  }

  return (
    <div className="space-y-6">
      {/* 3. Devis */}
      <Card className={afficher("devis") ? "" : "hidden"}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Fiche 04 · Devis client</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">{devis ? `${devis.numero} · ${devis.statut}` : "À établir après l'expertise"}</p>
          </div>
          <div className="flex gap-2">
            {devis && (
              <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/devis/${devis.id}`} target="_blank" rel="noreferrer" />}>
                <Download className="mr-1 h-4 w-4" /> PDF
              </Button>
            )}
            {devis && !devisAccepte && !editionDevis && <Button variant="outline" size="sm" onClick={() => setEditionDevis(true)}>Modifier</Button>}
          </div>
        </CardHeader>
        <CardContent>
          {devisAccepte && !editionDevis ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-4 text-sm">
                <span>Montant HT : <strong>{Number(devis.montantHT).toLocaleString("fr-FR")} FCFA</strong></span>
                <span>Net à payer : <strong>{Number(devis.netAPayer).toLocaleString("fr-FR")} FCFA</strong></span>
                <Badge variant="outline" className="border-emerald-300 text-emerald-700">Accepté</Badge>
              </div>
              <div className="divide-y rounded-lg border text-sm">
                {devis.lignes.map((ligne: any) => (
                  <div key={ligne.id} className="flex justify-between gap-3 px-3 py-2">
                    <span>{ligne.designation}</span>
                    <span className="text-muted-foreground">{Number(ligne.quantite)} × {Number(ligne.prixUnitaire).toLocaleString("fr-FR")}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : editionDevis ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="devisObjet">Objet du devis</Label>
                <Input id="devisObjet" value={devisObjet} onChange={(e) => setDevisObjet(e.target.value)} placeholder="Réparation et remplacement des pièces du véhicule" />
              </div>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[760px] text-sm">
                  <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="p-2">Type</th>
                      <th className="p-2">Désignation</th>
                      <th className="p-2">Référence</th>
                      <th className="p-2">Qté</th>
                      <th className="p-2">P.U.</th>
                      <th className="p-2">Heures</th>
                      <th className="p-2 text-right">Total</th>
                      <th className="p-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {lignes.map((ligne, index) => (
                      <tr key={index} className="border-t">
                        <td className="p-1.5">
                          <select className={selectClass} value={ligne.type} onChange={(e) => majLigne(index, "type", e.target.value)}>
                            {TYPES.map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
                          </select>
                        </td>
                        <td className="p-1.5"><Input value={ligne.designation} onChange={(e) => majLigne(index, "designation", e.target.value)} placeholder="Désignation" /></td>
                        <td className="p-1.5"><Input value={ligne.reference} onChange={(e) => majLigne(index, "reference", e.target.value)} placeholder="Réf." /></td>
                        <td className="p-1.5 w-20"><Input type="number" value={ligne.quantite} onChange={(e) => majLigne(index, "quantite", e.target.value)} /></td>
                        <td className="p-1.5 w-28"><Input type="number" value={ligne.prixUnitaire} onChange={(e) => majLigne(index, "prixUnitaire", e.target.value)} /></td>
                        <td className="p-1.5 w-20"><Input type="number" value={ligne.heures} onChange={(e) => majLigne(index, "heures", e.target.value)} /></td>
                        <td className="p-1.5 text-right font-medium">{Math.round((Number(ligne.quantite) || 0) * (Number(ligne.prixUnitaire) || 0)).toLocaleString("fr-FR")}</td>
                        <td className="p-1.5 text-right">
                          <Button variant="ghost" size="icon" onClick={() => setLignes((prev) => prev.filter((_, i) => i !== index))} aria-label="Supprimer la ligne">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" size="sm" onClick={() => setLignes((prev) => [...prev, ligneVide()])}>
                  <Plus className="mr-1 h-4 w-4" /> Ajouter une ligne
                </Button>
                <div className="flex items-center gap-5 text-sm">
                  <span>Total HT : <strong>{totalHT.toLocaleString("fr-FR")} FCFA</strong></span>
                  {peut("dossier.devis") && <Button onClick={soumettreDevis} disabled={enCours}>{enCours ? "Enregistrement…" : "Enregistrer le devis"}</Button>}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="conditionsDevis">Conditions</Label>
                <Textarea id="conditionsDevis" rows={2} value={devisConditions} onChange={(e) => setDevisConditions(e.target.value)} placeholder="Validité, garantie, conditions de règlement…" />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Le devis apparaîtra ici après enregistrement.</p>
          )}
          {devis && !devisAccepte && !editionDevis && (
            <div className="mt-4 flex justify-end">
              {peut("dossier.devis.accepter") && <Button onClick={accepter} disabled={enCours}>Marquer le devis comme accepté</Button>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Bon de commande */}
      <Card className={afficher("bc") ? "" : "hidden"}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Fiche 05 · Bon de commande</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Produit par le contrôleur ou reçu du client : il précise ce qui doit être réparé, vaut validation du devis client et autorise la suite.
            </p>
          </div>
          {bon && (
            <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/bon-commande/${bon.id}`} target="_blank" rel="noreferrer" />}>
              <Download className="mr-1 h-4 w-4" /> Bon de commande PDF
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {bon && !editionBon ? (
            <div className="space-y-4 text-sm">
              {!devisAccepte && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  <span>
                    Bon de commande enregistré sans devis validé. Modifiez-le pour créer automatiquement le devis client validé à partir de ses lignes.
                  </span>
                  {peut("dossier.bc") && (
                    <Button variant="outline" size="sm" onClick={() => setEditionBon(true)}>Régulariser le BC</Button>
                  )}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="N° bon de commande" valeur={bon.numero} />
                <Info label="Date commande" valeur={new Date(bon.dateCommande ?? bon.dateBon ?? bon.createdAt).toLocaleDateString("fr-FR")} />
                <Info label="Validation client" valeur={bon.dateSignature ? new Date(bon.dateSignature).toLocaleDateString("fr-FR") : "—"} />
                <Info label="Reçu par" valeur={bon.source === "EMAIL" ? "E-mail" : "Présentiel"} />
                <Info label="N° OR client" valeur={bon.numeroORClient || "—"} />
                <Info label="VIN" valeur={bon.vin || "—"} />
                <Info label="Immatriculation" valeur={bon.immatriculation || "—"} />
                <Info label="Objet" valeur={bon.objet || "—"} className="sm:col-span-2" />
                <Info label="Fournisseur / magasin" valeur={[bon.codeFournisseur, bon.codeMagasin].filter(Boolean).join(" · ") || "—"} />
              </div>

              {lignesBon.some((l) => l.designation.trim()) ? (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[620px] text-sm">
                    <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="p-2">Désignation des travaux / pièces</th>
                        <th className="p-2">Réf.</th>
                        <th className="p-2 text-right">Qté</th>
                        <th className="p-2 text-right">P.U.</th>
                        <th className="p-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lignesBon.filter((l) => l.designation.trim()).map((l, i) => (
                        <tr key={i} className="border-t">
                          <td className="p-2">{l.designation}</td>
                          <td className="p-2 font-mono text-xs">{l.reference || "—"}</td>
                          <td className="p-2 text-right">{Number(l.quantite) || 0} {l.unite}</td>
                          <td className="p-2 text-right">{(Number(l.prixUnitaire) || 0).toLocaleString("fr-FR")}</td>
                          <td className="p-2 text-right font-medium">{Math.round((Number(l.quantite) || 0) * (Number(l.prixUnitaire) || 0)).toLocaleString("fr-FR")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Info label="Désignation" valeur={bon.designation || bon.objet || "—"} />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={`w-fit ${devisAccepte ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-800"}`}>
                    {devisAccepte ? "Validé client" : "BC reçu — devis à régulariser"}
                  </Badge>
                  {devisAccepte && <span className="text-xs text-muted-foreground">Devis accepté · proforma possible</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {peut("dossier.bc") && (
                    <Button variant="outline" size="sm" onClick={() => setEditionBon(true)}>Modifier le BC</Button>
                  )}
                  {bon.fichierNom ? (
                    <a className="text-xs font-medium text-primary underline-offset-2 hover:underline" href={`/api/bons-commande/${bon.id}/fichier`} target="_blank" rel="noreferrer">
                      Scan joint : {bon.fichierNom}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : !peut("dossier.bc") ? (
            <p className="text-sm text-muted-foreground">
              Le bon de commande est produit ou validé par le contrôleur.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="rounded-lg border border-emerald-300/60 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200">
                Le bon de commande vaut validation du devis par le client. Enregistrer crée un devis accepté
                s&apos;il n&apos;existe pas, ou met à jour le devis existant avec les lignes ci-dessous.
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Champ label="N° bon de commande (auto si vide)" id="bcNumero" value={bc.numero} onChange={(v) => setBc((p) => ({ ...p, numero: v }))} />
                <Champ label="Date commande" id="bcDate" type="date" value={bc.dateBon} onChange={(v) => setBc((p) => ({ ...p, dateBon: v, dateCommande: v }))} />
                <div className="space-y-1.5">
                  <Label htmlFor="bcSource">Canal / origine</Label>
                  <select id="bcSource" className={selectClass} value={bc.source} onChange={(e) => setBc((p) => ({ ...p, source: e.target.value }))}>
                    <option value="EMAIL">E-mail</option>
                    <option value="PRESENTIEL">Présentiel</option>
                  </select>
                </div>
                <Champ label="Date de validation client" id="bcDateSignature" type="date" value={bc.dateSignature} onChange={(v) => setBc((p) => ({ ...p, dateSignature: v }))} />
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-4">
                  <Label htmlFor="bcObjet">Objet du bon de commande</Label>
                  <Input id="bcObjet" value={bc.objet} onChange={(e) => setBc((p) => ({ ...p, objet: e.target.value }))} placeholder="Ex. Remplacement plaquettes et garniture de frein, vidange moteur…" />
                </div>
              </div>

              <div className="rounded-lg border bg-muted/20 p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Travaux et pièces à réaliser ({lignesBon.length}/12)
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={lignesBon.length >= 12}
                    onClick={() => setLignesBon((prev) => [...prev, ligneBonVide()])}
                  >
                    <Plus className="mr-1 h-4 w-4" /> Ajouter une ligne
                  </Button>
                </div>
                <div className="overflow-x-auto rounded-lg border bg-background">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="w-32 p-2">Type</th>
                        <th className="p-2">Désignation des travaux / pièces</th>
                        <th className="w-20 p-2">Réf.</th>
                        <th className="w-16 p-2">Qté</th>
                        <th className="w-20 p-2">Unité</th>
                        <th className="w-24 p-2">P.U. (FCFA)</th>
                        <th className="w-24 p-2 text-right">Total</th>
                        <th className="w-9 p-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {lignesBon.map((ligne, index) => (
                        <tr key={index} className="border-t">
                          <td className="p-1.5">
                            <select className="h-9 w-full rounded-lg border border-input bg-transparent px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" value={ligne.type} onChange={(e) => majLigneBon(index, "type", e.target.value)}>
                              {TYPES.map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
                            </select>
                          </td>
                          <td className="p-1.5"><Input value={ligne.designation} onChange={(e) => majLigneBon(index, "designation", e.target.value)} placeholder="Ex. Remplacement plaquettes de frein" /></td>
                          <td className="p-1.5"><Input value={ligne.reference} onChange={(e) => majLigneBon(index, "reference", e.target.value)} placeholder="Réf." /></td>
                          <td className="p-1.5"><Input type="number" min="0" step="0.5" value={ligne.quantite} onChange={(e) => majLigneBon(index, "quantite", e.target.value)} /></td>
                          <td className="p-1.5"><Input value={ligne.unite} onChange={(e) => majLigneBon(index, "unite", e.target.value)} /></td>
                          <td className="p-1.5"><Input type="number" min="0" value={ligne.prixUnitaire} onChange={(e) => majLigneBon(index, "prixUnitaire", e.target.value)} /></td>
                          <td className="p-2 text-right font-medium">{Math.round((Number(ligne.quantite) || 0) * (Number(ligne.prixUnitaire) || 0)).toLocaleString("fr-FR")}</td>
                          <td className="p-1.5 text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={lignesBon.length <= 1}
                              onClick={() => setLignesBon((prev) => prev.filter((_, i) => i !== index))}
                              aria-label="Supprimer la ligne"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_270px] sm:items-end">
                  <p className="text-xs text-muted-foreground">
                    Décrivez précisément ce que le client demande de réparer ou remplacer. Le total HT est calculé
                    automatiquement à partir des lignes.
                  </p>
                  <div className="space-y-2 rounded-lg border bg-background p-3 text-sm">
                    <div className="flex justify-between"><span>Total HT</span><strong>{totalHTBon.toLocaleString("fr-FR")} FCFA</strong></div>
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="bcTVA">TVA (FCFA)</Label>
                      <Input id="bcTVA" type="number" min="0" className="h-8 w-28 text-right" value={bc.montantTVA} onChange={(e) => setBc((p) => ({ ...p, montantTVA: e.target.value }))} />
                    </div>
                    <div className="flex justify-between border-t pt-2 text-base"><span>Total TTC</span><strong>{totalTTCBon.toLocaleString("fr-FR")} FCFA</strong></div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="bcFichier">Scan / PDF du BC client (facultatif)</Label>
                  <Input id="bcFichier" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(e) => lireBcFichier(e.target.files?.[0] ?? null)} />
                  {bcFichier ? <p className="text-xs text-muted-foreground">Fichier joint : {bcFichier.nom}</p> : null}
                  {bcFichierErreur ? <p className="text-xs text-destructive">{bcFichierErreur}</p> : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bcNotes">Notes internes</Label>
                  <Textarea id="bcNotes" rows={2} value={bc.notes} onChange={(e) => setBc((p) => ({ ...p, notes: e.target.value }))} placeholder="Conditions, délai, accord particulier…" />
                </div>
              </div>

              <details className="rounded-lg border bg-muted/20 p-3">
                <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Références du bon de commande client (facultatif)
                </summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Champ label="N° OR client" id="bcNumeroOR" value={bc.numeroORClient} onChange={(v) => setBc((p) => ({ ...p, numeroORClient: v }))} />
                  <Champ label="VIN / châssis" id="bcVin" value={bc.vin} onChange={(v) => setBc((p) => ({ ...p, vin: v }))} />
                  <Champ label="Immatriculation" id="bcImmat" value={bc.immatriculation} onChange={(v) => setBc((p) => ({ ...p, immatriculation: v }))} />
                  <Champ label="Code fournisseur" id="bcCodeFournisseur" value={bc.codeFournisseur} onChange={(v) => setBc((p) => ({ ...p, codeFournisseur: v }))} />
                  <Champ label="Code magasin" id="bcCodeMagasin" value={bc.codeMagasin} onChange={(v) => setBc((p) => ({ ...p, codeMagasin: v }))} />
                  <Champ label="Utilisateur / demandeur" id="bcUtilisateur" value={bc.utilisateur} onChange={(v) => setBc((p) => ({ ...p, utilisateur: v }))} />
                  <Champ label="Adresse de livraison" id="bcAdresse" value={bc.adresseLivraison} onChange={(v) => setBc((p) => ({ ...p, adresseLivraison: v }))} />
                </div>
              </details>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
                {bon && (
                  <Button variant="outline" onClick={() => { setEditionBon(false); setLignesBon(lignesBonInitiales(bon, devis)); }}>
                    Annuler
                  </Button>
                )}
                <Button onClick={soumettreBon} disabled={enCours}>
                  {enCours
                    ? "Enregistrement…"
                    : devis
                      ? "Enregistrer le BC et valider le devis"
                      : "Produire le BC et le devis validé"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Proforma */}
      <Card className={afficher("proforma") ? "" : "hidden"}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Fiche 06 · Facture proforma</CardTitle>
        </CardHeader>
        <CardContent>
          {!bon ? (
            <p className="text-sm text-muted-foreground">Enregistrez le bon de commande pour générer la proforma.</p>
          ) : facture ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span>Proforma : <strong>{facture.proformaNumero ?? facture.numeroFacture}</strong></span>
                <span>Net : <strong>{Number(facture.montantTotal).toLocaleString("fr-FR")} FCFA</strong></span>
                <Badge variant="outline">{facture.statut === "PROFORMA" ? "À valider" : "Validée"}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/proforma/${facture.id}`} target="_blank" rel="noreferrer" />}>
                  <Download className="mr-1 h-4 w-4" /> Proforma PDF
                </Button>
                {peut("dossier.proforma.valider") && facture.statut === "PROFORMA" && <Button size="sm" onClick={valider} disabled={enCours}>Valider la proforma et démarrer les travaux</Button>}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Générez la proforma officielle depuis le devis accepté et le bon de commande.</p>
              {peut("dossier.proforma.generer") && <Button onClick={generer} disabled={enCours}>{enCours ? "Génération…" : "Générer la proforma"}</Button>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 6-7. Travaux / facture */}
      <Card className={afficher("travaux") ? "" : "hidden"}>
        <CardHeader className="pb-3"><CardTitle className="text-base">Fiche 07 · Travaux et facture finale</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Le picklist validé est la source de vérité des pièces réellement posées : il doit être approuvé par l&apos;admin, signé par le contrôleur puis livré. La facture finale reprend ensuite ses lignes et la main-d&apos;œuvre.
          </p>

          <div className="space-y-2">
            {picklists.length === 0 ? (
              <div className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
                Aucun picklist pour ce dossier. Créez-le depuis l&apos;atelier, puis faites-le approuver, signer et livrer.
              </div>
            ) : (
              picklists.map((pk: any) => (
                <div key={pk.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                  <span className="font-medium">{pk.numeroPicklist} — {pk.mecanicienNom}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{Number(pk.montantTotal).toLocaleString("fr-FR")} FCFA</span>
                    <Badge variant="outline">
                      {pk.statut === "EN_ATTENTE" ? "En attente" : pk.statut === "APPROUVE_ADMIN" ? "Approuvé admin" : pk.statut === "SIGNE" ? "Signé" : "Livré"}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>

          {picklistsValides.length === 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              La facture finale reste verrouillée jusqu&apos;à validation d&apos;un picklist (statut Signé ou Livré).
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" nativeButton={false} render={<a href={`/ordres/${dossier.id}`} />}>
              <FileText className="mr-1 h-4 w-4" /> Ouvrir la vue atelier
            </Button>
            <Button variant="outline" nativeButton={false} render={<a href="/picklists/nouveau" />}>
              <FileText className="mr-1 h-4 w-4" /> Créer / voir les picklists
            </Button>
            {facture && facture.statut !== "PROFORMA" && (
              <Button variant="outline" nativeButton={false} render={<a href={`/api/pdf/processus/facture/${facture.id}`} target="_blank" rel="noreferrer" />}>
                <Download className="mr-1 h-4 w-4" /> Facture PDF
              </Button>
            )}
            {facture && facture.statut === "PROFORMA" && etape === "TRAVAUX" && picklistsValides.length > 0 && peut("dossier.facture") && (
              <Button onClick={facturer} disabled={enCours}>{enCours ? "Facturation…" : "Générer la facture finale"}</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 8. Bordereau de livraison */}
      <Card className={afficher("livraison") ? "" : "hidden"}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-base">Fiche 08 · Bordereau de livraison</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">Signatures du client et du vigile apposées manuellement sur la fiche imprimée, lors de la restitution du véhicule.</p>
          </div>
          {bordereau && (
            <Button variant="outline" size="sm" nativeButton={false} render={<a href={`/api/pdf/processus/bordereau-livraison/${bordereau.id}`} target="_blank" rel="noreferrer" />}>
              <Download className="mr-1 h-4 w-4" /> BL PDF
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {bordereau ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Badge variant="outline" className="border-emerald-300 text-emerald-700">{bordereau.statut}</Badge>
              <span>{bordereau.numero}</span>
              <span className="text-muted-foreground">{new Date(bordereau.dateLivraison).toLocaleDateString("fr-FR")}</span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Champ label="Date de livraison" id="blDate" type="date" value={bl.dateLivraison} onChange={(v) => setBl((p) => ({ ...p, dateLivraison: v }))} />
                <Champ label="Service" id="blService" value={bl.service} onChange={(v) => setBl((p) => ({ ...p, service: v }))} />
                <Champ label="Client" id="blClient" value={bl.clientNom} onChange={(v) => setBl((p) => ({ ...p, clientNom: v }))} />
                <Champ label="Vigile" id="blVigile" value={bl.livrePar} onChange={(v) => setBl((p) => ({ ...p, livrePar: v }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="blObservation">Observation</Label>
                <Textarea id="blObservation" rows={2} value={bl.observation} onChange={(e) => setBl((p) => ({ ...p, observation: e.target.value }))} />
              </div>
              <div className="flex justify-end">
                {peut("dossier.bordereau") && <Button onClick={soumettreBl} disabled={enCours}>{enCours ? "Enregistrement…" : "Enregistrer et marquer livré"}</Button>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, valeur, className }: { label: string; valeur?: string | null; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{valeur || "—"}</p>
    </div>
  );
}

function Champ({ label, id, value, onChange, type = "text" }: { label: string; id: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
