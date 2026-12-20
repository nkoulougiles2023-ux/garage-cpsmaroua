"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { creerDossier, modifierFicheEnregistrement } from "@/lib/actions/processus";
import {
  suggererClients,
  suggererVehicules,
  type SuggestionClient,
  type SuggestionVehicule,
} from "@/lib/actions/reception-suggestions";
import { SignaturePad } from "@/components/ordres/signature-pad";
import { nomClient } from "@/lib/utils/nom-client";
import { Check, Search, UserRound, X } from "lucide-react";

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

function normaliserPlaque(valeur: string) {
  return valeur
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
}

export function NouveauDossierForm({ dossier }: { dossier?: any }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const edition = Boolean(dossier?.id);
  const aDejaUneFiche = Boolean(dossier?.ficheEnregistrement);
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
  const [signatureResponsable, setSignatureResponsable] = useState<string | null>(fiche?.signatureResponsable ?? null);
  const [clientId, setClientId] = useState<string | null>(clientExistant?.id ?? null);
  const [rechercheClient, setRechercheClient] = useState("");
  const [suggestionsClients, setSuggestionsClients] = useState<SuggestionClient[]>([]);
  const [chargementClients, setChargementClients] = useState(false);
  const [messageClient, setMessageClient] = useState<string | null>(null);
  const [rechercheImmat, setRechercheImmat] = useState("");
  const [suggestionsVehicules, setSuggestionsVehicules] = useState<SuggestionVehicule[]>([]);
  const [chargementVehicules, setChargementVehicules] = useState(false);
  const [messageVehicule, setMessageVehicule] = useState<string | null>(null);

  function maj(champ: keyof typeof form, valeur: string) {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
  }

  function basculerDocument(cle: string) {
    setDocuments((prev) => ({ ...prev, [cle]: !prev[cle] }));
  }

  function basculerElement(element: string) {
    setElements((prev) => (prev.includes(element) ? prev.filter((e) => e !== element) : [...prev, element]));
  }

  function selectionnerClient(client: SuggestionClient) {
    setClientId(client.id);
    setForm((prev) => ({
      ...prev,
      clientNom: client.nom,
      clientPrenom: client.prenom,
      clientTelephone: client.telephone,
      clientEmail: client.email ?? "",
      clientAdresse: client.adresse ?? "",
    }));
    setRechercheClient("");
    setSuggestionsClients([]);
    setMessageClient(
      `Client existant chargé : ${nomClient(client)}. Les modifications seront appliquées à sa fiche.`,
    );
    setMessageVehicule(null);
  }

  function appliquerVehicule(vehicule: SuggestionVehicule, depuisRecherche = false) {
    setForm((prev) => ({
      ...prev,
      immatriculation: vehicule.matricule,
      vehiculeMarque: vehicule.marque,
      vehiculeModele: vehicule.modele,
      typeVehicule: vehicule.typeVehicule,
      numeroChassis: vehicule.numeroChassis ?? "",
      clientNom: vehicule.client.nom,
      clientPrenom: vehicule.client.prenom,
      clientTelephone: vehicule.client.telephone,
      clientEmail: vehicule.client.email ?? "",
      clientAdresse: vehicule.client.adresse ?? "",
    }));
    setClientId(vehicule.client.id);
    if (!depuisRecherche) {
      setRechercheImmat(vehicule.matricule);
      setSuggestionsVehicules([]);
    }
    setMessageVehicule(
      `Véhicule reconnu : ${vehicule.matricule} — ${vehicule.marque} ${vehicule.modele}. Client : ${nomClient(vehicule.client)}.`,
    );
    setMessageClient(
      "Client rattaché au véhicule chargé — ses coordonnées peuvent être complétées ou mises à jour.",
    );
  }

  // Suggestions de clients existants (nom, téléphone). Actives uniquement à la création.
  useEffect(() => {
    if (edition) return;
    const q = rechercheClient.trim();
    if (q.length < 2) {
      setSuggestionsClients([]);
      setChargementClients(false);
      return;
    }
    let annule = false;
    setChargementClients(true);
    const minuterie = window.setTimeout(async () => {
      try {
        const resultats = await suggererClients(q);
        if (annule) return;
        setSuggestionsClients(resultats);
      } catch {
        if (!annule) setSuggestionsClients([]);
      } finally {
        if (!annule) setChargementClients(false);
      }
    }, 260);
    return () => {
      annule = true;
      window.clearTimeout(minuterie);
    };
  }, [rechercheClient, edition]);

  // Saisie assistée par immatriculation : suggestions puis remplissage automatique
  // du véhicule et de son client dès que la plaque correspond à un véhicule connu.
  useEffect(() => {
    if (edition) return;
    const q = rechercheImmat.trim();
    if (q.length < 2) {
      setSuggestionsVehicules([]);
      setChargementVehicules(false);
      return;
    }
    let annule = false;
    setChargementVehicules(true);
    const minuterie = window.setTimeout(async () => {
      try {
        const resultats = await suggererVehicules(q);
        if (annule) return;
        const plaque = normaliserPlaque(q);
        const correspondance = resultats.find((v) => normaliserPlaque(v.matricule) === plaque);
        if (correspondance) {
          appliquerVehicule(correspondance, true);
          setSuggestionsVehicules([]);
        } else {
          setSuggestionsVehicules(resultats);
        }
      } catch {
        if (!annule) setSuggestionsVehicules([]);
      } finally {
        if (!annule) setChargementVehicules(false);
      }
    }, 300);
    return () => {
      annule = true;
      window.clearTimeout(minuterie);
    };
  }, [rechercheImmat, edition]);

  function soumettre() {
    setErreur(null);
    if (!form.clientNom.trim() || !form.clientTelephone.trim() || !form.vehiculeMarque.trim() || !form.immatriculation.trim() || !form.kilometrage) {
      setErreur("Renseignez le client (nom, téléphone), le véhicule (marque, immatriculation) et le kilométrage.");
      return;
    }
    demarrer(async () => {
      const donnees = {
        ...form,
        clientId,
        kilometrage: Number(form.kilometrage),
        datePremiereMiseCirculation: form.datePremiereMiseCirculation || null,
        etatPneus: pneus,
        etatJantes: jantes,
        documents,
        interieur,
        elementsAbimes: elements,
        signatureResponsable,
      };

      if (edition) {
        const resultat = await modifierFicheEnregistrement(dossier.id, donnees);
        if ("error" in resultat && resultat.error) {
          setErreur(String(resultat.error));
          toast.error("Fiche non enregistrée");
          return;
        }
        toast.success(
          "data" in resultat && resultat.data?.creee
            ? "Fiche 01 créée pour ce dossier."
            : "Fiche 01 mise à jour.",
        );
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
        toast.success(`Dossier ${resultat.data.numeroOR} créé — fiche 01 et OR générés.`);
        router.push(`/dossiers/${resultat.data.ordreId}`);
      }
    });
  }

  return (
    <div className="space-y-6 pb-16">
      {erreur && <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">{erreur}</div>}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Fiche 01 · Client</CardTitle>
            {!edition && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Search className="h-3.5 w-3.5" /> Saisie assistée : tapez un nom ou un téléphone pour voir les clients existants.
              </p>
            )}
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Champ
              label="Nom *"
              id="clientNom"
              value={form.clientNom}
              onChange={(v) => {
                maj("clientNom", v);
                if (!edition) {
                  setRechercheClient(v);
                  setMessageClient(null);
                }
              }}
            />
            <Champ label="Prénom" id="clientPrenom" value={form.clientPrenom} onChange={(v) => maj("clientPrenom", v)} />
            <Champ
              label="Téléphone *"
              id="clientTelephone"
              value={form.clientTelephone}
              onChange={(v) => {
                maj("clientTelephone", v);
                if (!edition) {
                  setRechercheClient(v);
                  setMessageClient(null);
                }
              }}
            />
            <Champ label="E-mail" id="clientEmail" value={form.clientEmail} onChange={(v) => maj("clientEmail", v)} />
            <div className="sm:col-span-2">
              <Champ label="Adresse" id="clientAdresse" value={form.clientAdresse} onChange={(v) => maj("clientAdresse", v)} />
            </div>
            {!edition && (
              <div className="space-y-2 sm:col-span-2">
                {clientId && (
                  <div className="suggestion-note suggestion-note--ok">
                    <span className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5" />
                      Client existant sélectionné — les modifications mettront à jour sa fiche.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setClientId(null);
                        setMessageClient(null);
                      }}
                      className="suggestion-detach"
                    >
                      <X className="h-3.5 w-3.5" /> Détacher
                    </button>
                  </div>
                )}
                {!clientId && messageClient && (
                  <p className="suggestion-note suggestion-note--ok">{messageClient}</p>
                )}
                {!clientId && !messageClient && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserRound className="h-3.5 w-3.5" />
                    Les suggestions apparaissent dès 2 caractères. Un client sélectionné préremplit nom, prénom, téléphone, e-mail et adresse.
                  </p>
                )}
                {chargementClients && (
                  <p className="text-xs text-muted-foreground">Recherche de clients…</p>
                )}
                {suggestionsClients.length > 0 && (
                  <ul className="suggestion-panel" aria-label="Clients existants suggérés">
                    {suggestionsClients.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          className="suggestion-item"
                          onClick={() => selectionnerClient(c)}
                        >
                          <span className="suggestion-item__main">
                            <span className="font-medium">{nomClient(c)}</span>
                            <span className="text-xs text-muted-foreground">
                              {c.telephone}
                              {c.email ? ` · ${c.email}` : ""}
                            </span>
                          </span>
                          {c.vehicles.length > 0 && (
                            <span className="suggestion-item__meta">
                              {c.vehicles.map((v) => v.matricule).join(" · ")}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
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
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Fiche 01 · Véhicule</CardTitle>
          {!edition && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Search className="h-3.5 w-3.5" /> Saisissez l&apos;immatriculation : si le véhicule est connu, marque, modèle, châssis, type et client se remplissent automatiquement.
            </p>
          )}
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Champ
            label="Immatriculation *"
            id="immatriculation"
            value={form.immatriculation}
            onChange={(v) => {
              maj("immatriculation", v);
              if (!edition) {
                setRechercheImmat(v);
                setMessageVehicule(null);
              }
            }}
          />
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
          {!edition && (
            <div className="space-y-2 sm:col-span-2 lg:col-span-4">
              {messageVehicule && (
                <p className="suggestion-note suggestion-note--ok">{messageVehicule}</p>
              )}
              {chargementVehicules && (
                <p className="text-xs text-muted-foreground">Recherche du véhicule…</p>
              )}
              {suggestionsVehicules.length > 0 && (
                <ul className="suggestion-panel" aria-label="Véhicules existants suggérés">
                  {suggestionsVehicules.map((v) => (
                    <li key={v.id}>
                      <button
                        type="button"
                        className="suggestion-item"
                        onClick={() => appliquerVehicule(v)}
                      >
                        <span className="suggestion-item__main">
                          <span className="font-mono text-xs font-semibold tracking-wide">{v.matricule}</span>
                          <span className="text-xs text-muted-foreground">
                            {v.marque} {v.modele} · {nomClient(v.client)} · {v.client.telephone}
                          </span>
                        </span>
                        <span className="suggestion-item__meta">Préremplir</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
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
              <Label htmlFor="commentaires">Commentaire sur l&apos;état du véhicule</Label>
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
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Validation — responsable garage</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Les signatures du réceptionniste et du chauffeur sont apposées manuellement sur la fiche imprimée.
            Seule la validation du responsable garage est capturée ici.
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm font-medium">Responsable garage</p>
          <SignaturePad label={signatureResponsable ? "Signature capturée" : "Faire signer le responsable garage"} onSign={setSignatureResponsable} />
          {signatureResponsable ? <img src={signatureResponsable} alt="Signature du responsable garage" className="h-12 max-w-[160px] object-contain" /> : null}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
        <Button variant="outline" nativeButton={false} render={<a href={edition ? `/dossiers/${dossier.id}` : "/dossiers"} />}>Annuler</Button>
        <Button onClick={soumettre} disabled={enCours}>
          {enCours
            ? edition
              ? aDejaUneFiche
                ? "Enregistrement…"
                : "Création de la fiche…"
              : "Création…"
            : edition
              ? aDejaUneFiche
                ? "Enregistrer les modifications de la fiche 01"
                : "Établir la fiche 01 pour ce dossier"
              : "Créer le dossier, la fiche 01 et l'OR"}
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
