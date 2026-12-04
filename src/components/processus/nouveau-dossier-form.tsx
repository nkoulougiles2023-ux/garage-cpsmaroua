"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { creerDossier, modifierFicheEnregistrement } from "@/lib/actions/processus";
import { SignaturePad } from "@/components/ordres/signature-pad";
import { cn } from "@/lib/utils";

const PNEUS = ["AVG", "AVD", "ARG", "ARD"] as const;
const JANTES = ["AVG", "AVD", "ARG", "ARD"] as const;
const ETATS_PNEU = ["Mauvais", "Moyen", "Neuf"];
const ETATS_JANTE = ["OK", "Abîmée"];
const ETATS_INTERIEUR = ["Propre", "Réparer", "Nettoyer"];
const CARBURANTS = ["Essence", "Diesel", "GPL", "Hybride", "Électrique"];
const NIVEAUX_CARBURANT = ["Réserve", "1/4", "1/2", "3/4", "Plein"];
const SERVICES = ["Tôlerie", "Soudure", "Électricité", "Poids lourds", "Poids légers", "Mécanique générale", "Autre"];

const DOCUMENTS: [string, string][] = [
  ["carteGrise", "Carte grise"],
  ["assurance", "Assurance"],
  ["carnetEntretien", "Carnet d'entretien"],
  ["livreBord", "Livre de bord"],
  ["kitSecours", "Kit de secours"],
  ["doubleCles", "Double des clés"],
  ["roueSecours", "Roue de secours"],
];

const INTERIEUR: [string, string][] = [
  ["siegeAvg", "Siège AVG"],
  ["siegeAvd", "Siège AVD"],
  ["siegeArg", "Siège ARG"],
  ["siegeArd", "Siège ARD"],
  ["banquette", "Banquette"],
  ["moquette", "Moquette"],
  ["cielToit", "Ciel de toit"],
];

const ELEMENTS = [
  "PC AV", "PC AR", "Capot", "Aile AVG", "Porte AVG", "Porte ARG", "Aile ARG",
  "Aile ARD", "Aile AVD", "Bas de caisse", "Rétroviseur G", "Rétroviseur D", "Lunette ARR",
  "Coffre", "Porte AVD", "Porte ARD", "Calandre", "Toit ouvrant", "Balais essuie-glace",
  "Toit panoramique", "Phare AV", "Antibrouillards", "Optique AR", "Vitre AV", "Vitre AR",
];

const selectClass = "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

type Etat = Record<string, string>;

export function NouveauDossierForm({ dossier }: { dossier?: any }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const edition = Boolean(dossier?.id);
  const fiche = dossier?.ficheEnregistrement;
  const clientExistant = dossier?.vehicle?.client;
  const vehiculeExistant = dossier?.vehicle;
  const dateCourte = (valeur: any) => (valeur ? String(valeur).slice(0, 10) : "");

  const [form, setForm] = useState({
    clientNom: fiche?.clientNom ?? clientExistant?.nom ?? "",
    clientPrenom: clientExistant?.prenom ?? "",
    clientTelephone: fiche?.clientTelephone ?? clientExistant?.telephone ?? "",
    clientEmail: fiche?.clientEmail ?? clientExistant?.email ?? "",
    clientAdresse: fiche?.clientAdresse ?? clientExistant?.adresse ?? "",
    vehiculeMarque: fiche?.vehiculeMarque ?? vehiculeExistant?.marque ?? "",
    vehiculeModele: fiche?.vehiculeModele ?? vehiculeExistant?.modele ?? "",
    immatriculation: fiche?.immatriculation ?? vehiculeExistant?.matricule ?? "",
    numeroChassis: fiche?.numeroChassis ?? vehiculeExistant?.numeroChassis ?? "",
    typeVehicule: fiche?.typeVehicule ?? vehiculeExistant?.typeVehicule ?? "VOITURE",
    carburant: fiche?.carburant ?? "Diesel",
    datePremiereMiseCirculation: dateCourte(fiche?.datePremiereMiseCirculation),
    kilometrage: String(fiche?.kilometrage ?? dossier?.kilometrage ?? ""),
    service: fiche?.service ?? dossier?.serviceDorigine ?? "Mécanique générale",
    numeroDS: fiche?.numeroDS ?? "",
    dateEntree: dateCourte(fiche?.dateEntree) || new Date().toISOString().slice(0, 10),
    pannesDeclarees: fiche?.pannesDeclarees ?? "",
    informationsComplementaires: fiche?.informationsComplementaires ?? "",
    commentaires: fiche?.commentaires ?? "",
    objetsValeur: fiche?.objetsValeur ?? "",
    niveauCarburant: fiche?.niveauCarburant ?? dossier?.niveauCarburant ?? "1/2",
    chauffeurNom: fiche?.chauffeurNom ?? dossier?.chauffeurNom ?? "",
    chauffeurTel: dossier?.chauffeurTel ?? "",
    receptionnisteNom: fiche?.receptionnisteNom ?? "",
    responsableGarageNom: fiche?.responsableGarageNom ?? "",
  });
  const [pneus, setPneus] = useState<Etat>({ AVG: "Moyen", AVD: "Moyen", ARG: "Moyen", ARD: "Moyen", ...(fiche?.etatPneus ?? {}) });
  const [jantes, setJantes] = useState<Etat>({ AVG: "OK", AVD: "OK", ARG: "OK", ARD: "OK", ...(fiche?.etatJantes ?? {}) });
  const [interieur, setInterieur] = useState<Etat>({
    siegeAvg: "Propre", siegeAvd: "Propre", siegeArg: "Propre", siegeArd: "Propre",
    banquette: "Propre", moquette: "Propre", cielToit: "Propre", ...(fiche?.interieur ?? {}),
  });
  const [documents, setDocuments] = useState<Record<string, boolean>>({
    carteGrise: true, assurance: true, carnetEntretien: false, livreBord: false,
    kitSecours: false, doubleCles: true, roueSecours: true, ...(fiche?.documents ?? {}),
  });
  const [elements, setElements] = useState<string[]>(Array.isArray(fiche?.elementsAbimes) ? fiche.elementsAbimes : []);
  const [signatureReceptionniste, setSignatureReceptionniste] = useState<string | null>(fiche?.signatureReceptionniste ?? null);
  const [signatureChauffeur, setSignatureChauffeur] = useState<string | null>(fiche?.signatureChauffeur ?? null);
  const [signatureResponsable, setSignatureResponsable] = useState<string | null>(fiche?.signatureResponsable ?? null);

  function maj(champ: keyof typeof form, valeur: string) {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
  }

  function basculerDocument(cle: string) {
    setDocuments((prev) => ({ ...prev, [cle]: !prev[cle] }));
  }

  function basculerElement(element: string) {
    setElements((prev) => (prev.includes(element) ? prev.filter((e) => e !== element) : [...prev, element]));
  }

  function soumettre() {
    setErreur(null);
    if (!form.clientNom.trim() || !form.clientTelephone.trim() || !form.vehiculeMarque.trim() || !form.immatriculation.trim() || !form.kilometrage) {
      setErreur("Renseignez le client (nom, téléphone), le véhicule (marque, immatriculation) et le kilométrage.");
      return;
    }
    demarrer(async () => {
      const donnees = {
        ...form,
        kilometrage: Number(form.kilometrage),
        datePremiereMiseCirculation: form.datePremiereMiseCirculation || null,
        etatPneus: pneus,
        etatJantes: jantes,
        documents,
        interieur,
        elementsAbimes: elements,
        signatureReceptionniste,
        signatureChauffeur,
        signatureResponsable,
      };

      if (edition) {
        const resultat = await modifierFicheEnregistrement(dossier.id, donnees);
        if ("error" in resultat && resultat.error) {
          setErreur(String(resultat.error));
          toast.error("Fiche non enregistrée");
          return;
        }
        toast.success("Fiche d'enregistrement mise à jour.");
        router.push(`/dossiers/${dossier.id}`);
        router.refresh();
        return;
      }

      const resultat = await creerDossier(donnees);
      if ("error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        toast.error("Dossier non créé");
        return;
      }
      if ("data" in resultat && resultat.data) {
        toast.success(`Dossier ${resultat.data.numeroOR} créé`);
        router.push(`/dossiers/${resultat.data.ordreId}`);
      }
    });
  }

  return (
    <div className="space-y-6 pb-16">
      {erreur && <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">{erreur}</div>}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">1. Client</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Champ label="Nom *" id="clientNom" value={form.clientNom} onChange={(v) => maj("clientNom", v)} />
            <Champ label="Prénom" id="clientPrenom" value={form.clientPrenom} onChange={(v) => maj("clientPrenom", v)} />
            <Champ label="Téléphone *" id="clientTelephone" value={form.clientTelephone} onChange={(v) => maj("clientTelephone", v)} />
            <Champ label="E-mail" id="clientEmail" value={form.clientEmail} onChange={(v) => maj("clientEmail", v)} />
            <div className="sm:col-span-2">
              <Champ label="Adresse" id="clientAdresse" value={form.clientAdresse} onChange={(v) => maj("clientAdresse", v)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Réception</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Champ label="Date d'entrée" id="dateEntree" type="date" value={form.dateEntree} onChange={(v) => maj("dateEntree", v)} />
            <Champ label="N° DS" id="numeroDS" value={form.numeroDS} onChange={(v) => maj("numeroDS", v)} />
            <Champ label="Réceptionniste" id="receptionnisteNom" value={form.receptionnisteNom} onChange={(v) => maj("receptionnisteNom", v)} />
            <Champ label="Responsable garage" id="responsableGarageNom" value={form.responsableGarageNom} onChange={(v) => maj("responsableGarageNom", v)} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">2. Véhicule</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Champ label="Immatriculation *" id="immatriculation" value={form.immatriculation} onChange={(v) => maj("immatriculation", v)} />
          <Champ label="Marque *" id="vehiculeMarque" value={form.vehiculeMarque} onChange={(v) => maj("vehiculeMarque", v)} />
          <Champ label="Modèle" id="vehiculeModele" value={form.vehiculeModele} onChange={(v) => maj("vehiculeModele", v)} />
          <Champ label="N° châssis" id="numeroChassis" value={form.numeroChassis} onChange={(v) => maj("numeroChassis", v)} />
          <div className="space-y-1.5">
            <Label htmlFor="typeVehicule">Type</Label>
            <select id="typeVehicule" className={selectClass} value={form.typeVehicule} onChange={(e) => maj("typeVehicule", e.target.value)}>
              <option value="VOITURE">Voiture / pick-up</option>
              <option value="CAMION">Camion / poids lourd</option>
              <option value="BUS">Bus</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="carburant">Carburant</Label>
            <select id="carburant" className={selectClass} value={form.carburant} onChange={(e) => maj("carburant", e.target.value)}>
              {CARBURANTS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Champ label="1re mise en circulation" id="datePremiereMiseCirculation" type="date" value={form.datePremiereMiseCirculation} onChange={(v) => maj("datePremiereMiseCirculation", v)} />
          <Champ label="Kilométrage *" id="kilometrage" type="number" value={form.kilometrage} onChange={(v) => maj("kilometrage", v)} />
          <div className="space-y-1.5">
            <Label htmlFor="service">Service / atelier</Label>
            <select id="service" className={selectClass} value={form.service} onChange={(e) => maj("service", e.target.value)}>
              {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chauffeurNom">Chauffeur</Label>
            <Input id="chauffeurNom" value={form.chauffeurNom} onChange={(e) => maj("chauffeurNom", e.target.value)} placeholder="Nom du chauffeur" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chauffeurTel">Téléphone chauffeur</Label>
            <Input id="chauffeurTel" value={form.chauffeurTel} onChange={(e) => maj("chauffeurTel", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="niveauCarburant">Niveau carburant</Label>
            <select id="niveauCarburant" className={selectClass} value={form.niveauCarburant} onChange={(e) => maj("niveauCarburant", e.target.value)}>
              {NIVEAUX_CARBURANT.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">3. Pannes déclarées et informations complémentaires</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="pannesDeclarees">Pannes déclarées par le client (une par ligne)</Label>
            <Textarea id="pannesDeclarees" rows={4} value={form.pannesDeclarees} onChange={(e) => maj("pannesDeclarees", e.target.value)} placeholder="Ex. bruit au freinage, fuite d'huile, batterie faible…" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="informationsComplementaires">Informations complémentaires</Label>
              <Textarea id="informationsComplementaires" rows={3} value={form.informationsComplementaires} onChange={(e) => maj("informationsComplementaires", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="commentaires">Commentaire sur l'état du véhicule</Label>
              <Textarea id="commentaires" rows={3} value={form.commentaires} onChange={(e) => maj("commentaires", e.target.value)} />
            </div>
          </div>
          <Champ label="Objet de valeur dans le véhicule" id="objetsValeur" value={form.objetsValeur} onChange={(v) => maj("objetsValeur", v)} />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">4. État du véhicule</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Pneus</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PNEUS.map((pos) => (
                  <div key={pos} className="space-y-1">
                    <Label className="text-xs">{pos}</Label>
                    <select className={selectClass} value={pneus[pos]} onChange={(e) => setPneus((p) => ({ ...p, [pos]: e.target.value }))}>
                      {ETATS_PNEU.map((etat) => <option key={etat} value={etat}>{etat}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Jantes</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {JANTES.map((pos) => (
                  <div key={pos} className="space-y-1">
                    <Label className="text-xs">{pos}</Label>
                    <select className={selectClass} value={jantes[pos]} onChange={(e) => setJantes((p) => ({ ...p, [pos]: e.target.value }))}>
                      {ETATS_JANTE.map((etat) => <option key={etat} value={etat}>{etat}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Documents et équipements présents</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {DOCUMENTS.map(([cle, label]) => (
                  <label key={cle} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="h-4 w-4 rounded border-input" checked={Boolean(documents[cle])} onChange={() => basculerDocument(cle)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">5. Intérieur et éléments abîmés</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Intérieur</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {INTERIEUR.map(([cle, label]) => (
                  <div key={cle} className="space-y-1">
                    <Label className="text-xs">{label}</Label>
                    <select className={selectClass} value={interieur[cle]} onChange={(e) => setInterieur((p) => ({ ...p, [cle]: e.target.value }))}>
                      {ETATS_INTERIEUR.map((etat) => <option key={etat} value={etat}>{etat}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Éléments abîmés</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                {ELEMENTS.map((element) => (
                  <label key={element} className="flex items-center gap-2 text-xs">
                    <input type="checkbox" className="h-4 w-4 rounded border-input" checked={elements.includes(element)} onChange={() => basculerElement(element)} />
                    {element}
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">6. Signatures d'entrée</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <p className="text-sm font-medium">Réceptionniste</p>
            <SignaturePad label={signatureReceptionniste ? "Signature capturée" : "Faire signer le réceptionniste"} onSign={setSignatureReceptionniste} />
            {signatureReceptionniste ? <img src={signatureReceptionniste} alt="Signature réceptionniste" className="h-12 max-w-[160px] object-contain" /> : null}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Chauffeur / client</p>
            <SignaturePad label={signatureChauffeur ? "Signature capturée" : "Faire signer le chauffeur"} onSign={setSignatureChauffeur} />
            {signatureChauffeur ? <img src={signatureChauffeur} alt="Signature chauffeur" className="h-12 max-w-[160px] object-contain" /> : null}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Responsable garage</p>
            <SignaturePad label={signatureResponsable ? "Signature capturée" : "Faire signer le responsable"} onSign={setSignatureResponsable} />
            {signatureResponsable ? <img src={signatureResponsable} alt="Signature responsable" className="h-12 max-w-[160px] object-contain" /> : null}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
        <Button variant="outline" nativeButton={false} render={<a href={edition ? `/dossiers/${dossier.id}` : "/dossiers"} />}>Annuler</Button>
        <Button onClick={soumettre} disabled={enCours}>
          {enCours
            ? edition
              ? "Enregistrement…"
              : "Création…"
            : edition
              ? "Enregistrer les modifications de la fiche"
              : "Créer le dossier et la fiche d'enregistrement"}
        </Button>
      </div>
    </div>
  );
}

function Champ({
  label,
  id,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (valeur: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
