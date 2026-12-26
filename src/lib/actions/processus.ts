"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { exigerPage, exigerRole, signatureValide } from "./guard";
import {
  generateNumeroBordereau,
  generateNumeroDevis,
  generateNumeroExpertise,
  generateNumeroFicheEnregistrement,
  generateNumeroOR,
} from "@/lib/utils/numbering";
import { genererNumeroFacturePourClient } from "@/lib/facturation";
import { calculerTotauxAjoutes, LIBELLE_IR_DEVIS, TAUX_IR_DEVIS, TAUX_TVA_DEVIS } from "@/lib/utils/devis-calcul";
import { EtapeProcessus, Prisma, Role, SourceBonCommande, StatutFacture, StatutPanne, TypeLigneDevis, TypeVehicule } from "@prisma/client";

const ROLES_RECEPTION: Role[] = [Role.ADMIN, Role.RECEPTIONNISTE];
const ROLES_ATELIER: Role[] = [Role.ADMIN, Role.CONTROLEUR, Role.RECEPTIONNISTE];

function texte(valeur: unknown): string | null {
  if (typeof valeur !== "string") return null;
  const propre = valeur.trim();
  return propre.length ? propre : null;
}

function entier(valeur: unknown, defaut = 0): number {
  const n = Number(valeur);
  return Number.isFinite(n) ? Math.round(n) : defaut;
}

function dateOuNull(valeur: unknown): Date | null {
  if (typeof valeur !== "string" || !valeur.trim()) return null;
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? null : date;
}

function typeVehiculeDepuis(valeur: unknown): TypeVehicule {
  const brut = String(valeur ?? "").toUpperCase();
  if (brut.includes("CAMION") || brut.includes("POIDS")) return TypeVehicule.CAMION;
  if (brut.includes("BUS")) return TypeVehicule.BUS;
  return TypeVehicule.VOITURE;
}

/** Crée le dossier complet : client, véhicule, OR et fiche d'enregistrement. */
export async function creerDossier(data: unknown) {
  const acces = await exigerRole(ROLES_RECEPTION, "dossier.creer");
  if (!acces.ok) return { error: acces.error };

  const d = (data ?? {}) as Record<string, unknown>;
  const nom = texte(d.clientNom);
  const telephone = texte(d.clientTelephone);
  const marque = texte(d.vehiculeMarque);
  const immatriculation = texte(d.immatriculation);
  const kilometrage = entier(d.kilometrage, -1);

  if (!nom) return { error: "Le nom du client est obligatoire." };
  if (!telephone) return { error: "Le téléphone du client est obligatoire." };
  if (!marque) return { error: "La marque du véhicule est obligatoire." };
  if (!immatriculation) return { error: "L'immatriculation est obligatoire." };
  if (kilometrage < 0) return { error: "Le kilométrage est obligatoire." };

  try {
    const clientIdFourni = texte(d.clientId);
    const donneesClient = {
      nom,
      prenom: texte(d.clientPrenom) ?? "",
      telephone,
      email: texte(d.clientEmail),
      adresse: texte(d.clientAdresse),
    };
    let client;
    if (clientIdFourni) {
      const existant = await db.client.findUnique({ where: { id: clientIdFourni } });
      if (!existant) return { error: "Le client sélectionné est introuvable." };
      if (telephone !== existant.telephone) {
        const conflit = await db.client.findUnique({
          where: { telephone },
          select: { id: true },
        });
        if (conflit && conflit.id !== existant.id) {
          return { error: "Ce numéro de téléphone appartient déjà à un autre client." };
        }
      }
      client = await db.client.update({
        where: { id: existant.id },
        data: donneesClient,
      });
    } else {
      client = await db.client.upsert({
        where: { telephone },
        update: donneesClient,
        create: { ...donneesClient, telephone },
      });
    }

    const vehicle = await db.vehicle.upsert({
      where: { matricule: immatriculation },
      update: {
        marque,
        modele: texte(d.vehiculeModele) ?? "",
        numeroChassis: texte(d.numeroChassis),
        typeVehicule: typeVehiculeDepuis(d.typeVehicule),
        clientId: client.id,
      },
      create: {
        matricule: immatriculation,
        marque,
        modele: texte(d.vehiculeModele) ?? "",
        numeroChassis: texte(d.numeroChassis),
        typeVehicule: typeVehiculeDepuis(d.typeVehicule),
        clientId: client.id,
      },
    });

    const pannes = String(d.pannesDeclarees ?? "")
      .split(/\n|;/)
      .map((ligne) => ligne.trim())
      .filter(Boolean)
      .slice(0, 25);

    let ordre: { id: string; numeroOR: string } | null = null;
    for (let essai = 0; essai < 5 && !ordre; essai += 1) {
      const numeroOR = await generateNumeroOR();
      try {
        ordre = await db.ordreReparation.create({
          data: {
            numeroOR,
            vehicleId: vehicle.id,
            chauffeurNom: texte(d.chauffeurNom) ?? nom,
            chauffeurTel: texte(d.chauffeurTel) ?? telephone,
            serviceDorigine: texte(d.service),
            kilometrage,
            niveauCarburant: texte(d.niveauCarburant) ?? "—",
            niveauUsurePneus: texte(d.niveauUsurePneus) ?? "—",
            createdById: acces.userId,
            etape: EtapeProcessus.ENREGISTREMENT,
            pannes: {
              create: pannes.map((description) => ({
                description,
                statut: StatutPanne.SIGNALE,
              })),
            },
          },
          select: { id: true, numeroOR: true },
        });
      } catch (erreur) {
        if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") continue;
        throw erreur;
      }
    }
    if (!ordre) return { error: "Numéro d'ordre de réparation indisponible, réessayez." };

    const numero = await generateNumeroFicheEnregistrement();
    const fiche = await db.ficheEnregistrement.create({
      data: {
        numero,
        ordreReparationId: ordre.id,
        dateEntree: dateOuNull(d.dateEntree) ?? new Date(),
        clientNom: nom,
        clientTelephone: telephone,
        clientEmail: texte(d.clientEmail),
        clientAdresse: texte(d.clientAdresse),
        vehiculeMarque: marque,
        vehiculeModele: texte(d.vehiculeModele),
        immatriculation,
        numeroChassis: texte(d.numeroChassis),
        datePremiereMiseCirculation: dateOuNull(d.datePremiereMiseCirculation),
        carburant: texte(d.carburant),
        typeVehicule: texte(d.typeVehicule),
        kilometrage,
        service: texte(d.service),
        numeroDS: texte(d.numeroDS),
        pannesDeclarees: texte(d.pannesDeclarees),
        informationsComplementaires: texte(d.informationsComplementaires),
        commentaires: texte(d.commentaires),
        objetsValeur: texte(d.objetsValeur),
        etatPneus: d.etatPneus && typeof d.etatPneus === "object" ? d.etatPneus : undefined,
        etatJantes: d.etatJantes && typeof d.etatJantes === "object" ? d.etatJantes : undefined,
        documents: d.documents && typeof d.documents === "object" ? d.documents : undefined,
        interieur: d.interieur && typeof d.interieur === "object" ? d.interieur : undefined,
        elementsAbimes: Array.isArray(d.elementsAbimes) ? d.elementsAbimes : undefined,
        niveauCarburant: texte(d.niveauCarburant),
        receptionnisteNom: texte(d.receptionnisteNom),
        chauffeurNom: texte(d.chauffeurNom),
        responsableGarageNom: texte(d.responsableGarageNom),
        signatureResponsable: signatureValide(d.signatureResponsable) ? d.signatureResponsable : undefined,
        createdById: acces.userId,
      },
      select: { id: true, numero: true },
    });

    revalidatePath("/dossiers");
    revalidatePath("/dashboard");
    return { data: { ordreId: ordre.id, ficheId: fiche.id, numeroOR: ordre.numeroOR, numeroFiche: fiche.numero } };
  } catch (erreur) {
    console.error("Création du dossier CPS:", erreur);
    return { error: "Création du dossier impossible (base de données)." };
  }
}

/**
 * Complète ou corrige la fiche d'enregistrement d'un dossier existant.
 * Les champs restent saisis par le réceptionniste ; le reste du flow (expertise,
 * devis, proforma, facture) réutilise ensuite ces informations.
 */
export async function modifierFicheEnregistrement(ordreId: string, data: unknown) {
  const acces = await exigerRole(ROLES_RECEPTION, "dossier.fiche");
  if (!acces.ok) return { error: acces.error };

  const d = (data ?? {}) as Record<string, unknown>;
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      ficheEnregistrement: true,
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };
  const ficheExistante = ordre.ficheEnregistrement;
  const numeroFiche = ficheExistante ? null : await generateNumeroFicheEnregistrement();

  const nom = texte(d.clientNom);
  const telephone = texte(d.clientTelephone);
  const marque = texte(d.vehiculeMarque);
  const immatriculation = texte(d.immatriculation);
  const kilometrage = entier(d.kilometrage, -1);

  if (!nom) return { error: "Le nom du client est obligatoire." };
  if (!telephone) return { error: "Le téléphone du client est obligatoire." };
  if (!marque) return { error: "La marque du véhicule est obligatoire." };
  if (!immatriculation) return { error: "L'immatriculation est obligatoire." };
  if (kilometrage < 0) return { error: "Le kilométrage est obligatoire." };

  try {
    await db.$transaction(async (tx) => {
      await tx.client.update({
        where: { id: ordre.vehicle.clientId },
        data: {
          nom,
          prenom: texte(d.clientPrenom) ?? "",
          telephone,
          email: texte(d.clientEmail),
          adresse: texte(d.clientAdresse),
        },
      });

      await tx.vehicle.update({
        where: { id: ordre.vehicleId },
        data: {
          matricule: immatriculation,
          marque,
          modele: texte(d.vehiculeModele) ?? "",
          numeroChassis: texte(d.numeroChassis),
          typeVehicule: typeVehiculeDepuis(d.typeVehicule),
        },
      });

      await tx.ordreReparation.update({
        where: { id: ordreId },
        data: {
          kilometrage,
          serviceDorigine: texte(d.service),
          chauffeurNom: texte(d.chauffeurNom) ?? nom,
          chauffeurTel: texte(d.chauffeurTel) ?? telephone,
          niveauCarburant: texte(d.niveauCarburant) ?? ordre.niveauCarburant,
        },
      });

      const ficheData: Omit<
        Prisma.FicheEnregistrementUncheckedCreateInput,
        "numero" | "ordreReparationId" | "createdById"
      > = {
        dateEntree: dateOuNull(d.dateEntree) ?? ficheExistante?.dateEntree ?? ordre.dateEntree,
        clientNom: nom,
        clientTelephone: telephone,
        clientEmail: texte(d.clientEmail),
        clientAdresse: texte(d.clientAdresse),
        vehiculeMarque: marque,
        vehiculeModele: texte(d.vehiculeModele),
        immatriculation,
        numeroChassis: texte(d.numeroChassis),
        datePremiereMiseCirculation: dateOuNull(d.datePremiereMiseCirculation),
        carburant: texte(d.carburant),
        typeVehicule: texte(d.typeVehicule),
        kilometrage,
        service: texte(d.service),
        numeroDS: texte(d.numeroDS),
        pannesDeclarees: texte(d.pannesDeclarees),
        informationsComplementaires: texte(d.informationsComplementaires),
        commentaires: texte(d.commentaires),
        objetsValeur: texte(d.objetsValeur),
        niveauCarburant: texte(d.niveauCarburant),
        receptionnisteNom: texte(d.receptionnisteNom),
        chauffeurNom: texte(d.chauffeurNom),
        responsableGarageNom: texte(d.responsableGarageNom),
      };

      if (d.etatPneus && typeof d.etatPneus === "object") ficheData.etatPneus = d.etatPneus as Prisma.InputJsonValue;
      if (d.etatJantes && typeof d.etatJantes === "object") ficheData.etatJantes = d.etatJantes as Prisma.InputJsonValue;
      if (d.documents && typeof d.documents === "object") ficheData.documents = d.documents as Prisma.InputJsonValue;
      if (d.interieur && typeof d.interieur === "object") ficheData.interieur = d.interieur as Prisma.InputJsonValue;
      if (Array.isArray(d.elementsAbimes)) ficheData.elementsAbimes = d.elementsAbimes as Prisma.InputJsonValue;
      if (signatureValide(d.signatureResponsable)) ficheData.signatureResponsable = d.signatureResponsable;

      if (ficheExistante) {
        await tx.ficheEnregistrement.update({
          where: { id: ficheExistante.id },
          data: ficheData,
        });
      } else {
        await tx.ficheEnregistrement.create({
          data: {
            ...ficheData,
            numero: numeroFiche!,
            ordreReparationId: ordreId,
            createdById: acces.userId,
          },
        });
      }
    });

    revalidatePath(`/dossiers/${ordreId}`);
    revalidatePath("/dossiers");
    revalidatePath("/dashboard");
    revalidatePath("/reception/dashboard");
    return { data: { success: true, creee: !ficheExistante } };
  } catch (erreur) {
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === "P2002") {
      return { error: "Ce téléphone ou cette immatriculation est déjà utilisé par un autre dossier." };
    }
    console.error("Modification de la fiche d'enregistrement impossible:", erreur);
    return { error: "Modification impossible (base de données)." };
  }
}

/** Enregistre / met à jour le rapport d'expertise et avance le dossier au devis. */
export async function enregistrerExpertise(ordreId: string, data: unknown) {
  const acces = await exigerRole(ROLES_ATELIER, "dossier.expertise");
  if (!acces.ok) return { error: acces.error };

  const d = (data ?? {}) as Record<string, unknown>;
  const mission = texte(d.mission);
  if (!mission) return { error: "La mission d'expertise est obligatoire." };

  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: { vehicle: { include: { client: true } }, ficheExpertise: true },
  });
  if (!ordre) return { error: "Dossier introuvable." };

  const ficheExistante = ordre.ficheExpertise;
  const echeance = Number(d.heuresEstimees);
  const donnees = {
    dateExpertise: dateOuNull(d.dateExpertise) ?? new Date(),
    clientNom: texte(d.clientNom) ?? ordre.vehicle.client.nom,
    vehiculeMarque: texte(d.vehiculeMarque) ?? ordre.vehicle.marque,
    vehiculeModele: texte(d.vehiculeModele) ?? ordre.vehicle.modele,
    immatriculation: texte(d.immatriculation) ?? ordre.vehicle.matricule,
    numeroChassis: texte(d.numeroChassis) ?? ordre.vehicle.numeroChassis,
    datePremiereMiseCirculation: dateOuNull(d.datePremiereMiseCirculation),
    kilometrage: d.kilometrage === "" ? null : entier(d.kilometrage, ordre.kilometrage),
    carburant: texte(d.carburant),
    mission,
    problemesConstates: texte(d.problemesConstates),
    analyse: texte(d.analyse),
    recommandations: texte(d.recommandations),
    piecesAProposer: Array.isArray(d.piecesAProposer) ? d.piecesAProposer : undefined,
    heuresEstimees: Number.isFinite(echeance) ? echeance : null,
    priorite: texte(d.priorite),
    mecanicienNom: texte(d.mecanicienNom),
    signatureMecanicien: texte(d.signatureMecanicien),
    signatureChefGarage: texte(d.signatureChefGarage),
    // Identité complémentaire du véhicule
    puissanceFiscale: texte(d.puissanceFiscale),
    numeroMoteur: texte(d.numeroMoteur),
    typeVehicule: texte(d.typeVehicule),
    couleur: texte(d.couleur),
    // Rapport d'expertise technique — examen par organe
    etatCarrosserie: texte(d.etatCarrosserie),
    equipementsInterieur: texte(d.equipementsInterieur),
    eclairage: texte(d.eclairage),
    pneumatiques: texte(d.pneumatiques),
    freinage: texte(d.freinage),
    suspension: texte(d.suspension),
    transmission: texte(d.transmission),
    compartimentMoteur: texte(d.compartimentMoteur),
    essaiRoutier: texte(d.essaiRoutier),
    conclusion: texte(d.conclusion),
    // Fiche de diagnostic atelier (fiche de travail CPS)
    typeIntervention: texte(d.typeIntervention),
    accessoiresVehicule: texte(d.accessoiresVehicule),
    outils: texte(d.outils),
    radioVhf: typeof d.radioVhf === "boolean" ? d.radioVhf : undefined,
    cric: typeof d.cric === "boolean" ? d.cric : undefined,
    autoRadio: typeof d.autoRadio === "boolean" ? d.autoRadio : undefined,
    cleMoteur: typeof d.cleMoteur === "boolean" ? d.cleMoteur : undefined,
    taches:
      Array.isArray(d.taches) && d.taches.length
        ? d.taches
            .filter((t: any) => t && String(t.description ?? "").trim())
            .slice(0, 80)
            .map((t: any) => ({
              description: String(t.description).trim().slice(0, 300),
              heures: Number.isFinite(Number(t.heures)) && t.heures !== null && t.heures !== "" ? Number(t.heures) : null,
            }))
        : undefined,
    accessoiresEntree: texte(d.accessoiresEntree),
    accessoiresSortie: texte(d.accessoiresSortie),
    prochainControle: dateOuNull(d.prochainControle),
    receptionFinaleNom: texte(d.receptionFinaleNom),
    receptionFinaleDate: dateOuNull(d.receptionFinaleDate),
    signatureReceptionFinale: texte(d.signatureReceptionFinale),
  };

  const fiche = ficheExistante
    ? await db.ficheExpertise.update({ where: { id: ficheExistante.id }, data: donnees })
    : await db.ficheExpertise.create({
        data: {
          ...donnees,
          numero: await generateNumeroExpertise(),
          ordreReparationId: ordreId,
          createdById: acces.userId,
        },
      });

  // Ne jamais faire régresser un dossier déjà avancé (devis, travaux…) :
  // l'expertise peut être modifiée après coup sans changer l'étape.
  if (ordre.etape === EtapeProcessus.ENREGISTREMENT || ordre.etape === EtapeProcessus.EXPERTISE) {
    await db.ordreReparation.update({
      where: { id: ordreId },
      data: { etape: EtapeProcessus.DEVIS },
    });
  }

  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath("/dossiers");
  revalidatePath("/dashboard");
  return { data: { ficheId: fiche.id, numero: fiche.numero } };
}

/** Charge un dossier complet pour l'espace de travail. */
export async function getDossierById(ordreId: string) {
  const acces = await exigerPage("/dossiers");
  if (!acces.ok) return null;

  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      pannes: true,
      ficheEnregistrement: true,
      ficheExpertise: true,
      devis: { include: { lignes: { orderBy: { ordre: "asc" } } } },
      bonsCommande: { orderBy: { createdAt: "desc" } },
      facture: true,
      bordereauLivraison: true,
      picklists: { include: { items: { include: { piece: true } } } },
      interventions: true,
      createdBy: { select: { nom: true, prenom: true } },
    },
  });
  if (!ordre) return null;

  return JSON.parse(
    JSON.stringify({
      ...ordre,
      ficheExpertise: ordre.ficheExpertise
        ? {
            ...ordre.ficheExpertise,
            heuresEstimees: ordre.ficheExpertise.heuresEstimees ? Number(ordre.ficheExpertise.heuresEstimees) : null,
          }
        : null,
      devis: ordre.devis
        ? {
            ...ordre.devis,
            lignes: ordre.devis.lignes.map((ligne) => ({
              ...ligne,
              quantite: Number(ligne.quantite),
            })),
          }
        : null,
      interventions: ordre.interventions.map((intervention) => ({
        ...intervention,
        heuresTravail: Number(intervention.heuresTravail),
      })),
    })
  );
}

/** Liste des dossiers avec leur avancement. */
export async function getDossiers() {
  const acces = await exigerPage("/dossiers");
  if (!acces.ok) return [];

  return db.ordreReparation.findMany({
    include: {
      vehicle: { include: { client: true } },
      ficheEnregistrement: { select: { numero: true } },
      ficheExpertise: { select: { numero: true } },
      devis: { select: { numero: true, statut: true, netAPayer: true } },
      facture: { select: { numeroFacture: true, statut: true, montantTotal: true } },
      bordereauLivraison: { select: { numero: true, statut: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

// ============================================================
// Devis → bon de commande → proforma → travaux → facture → BL
// ============================================================

type LigneEntree = {
  type?: string;
  designation?: string;
  reference?: string | null;
  quantite?: unknown;
  prixUnitaire?: unknown;
  remisePourcent?: unknown;
};

function typeLigne(valeur: unknown): TypeLigneDevis {
  const brut = String(valeur ?? "PIECE").toUpperCase();
  if (brut in TypeLigneDevis) return brut as TypeLigneDevis;
  return TypeLigneDevis.PIECE;
}

function nombre(valeur: unknown, defaut = 0): number {
  const n = Number(valeur);
  return Number.isFinite(n) ? n : defaut;
}

/**
 * Après correction d'un devis / d'un BC, la facture finale suit toujours.
 * - proforma : reste proforma ;
 * - facture soldée et nouveau total couvert par les paiements : payée ;
 * - sinon (complément dû, ou facture en attente) : en attente.
 */
function statutFactureApresCorrection(
  statutActuel: StatutFacture,
  montantTotal: number,
  montantPaye: number,
): StatutFacture {
  if (statutActuel === StatutFacture.PROFORMA) return StatutFacture.PROFORMA;
  const restant = Math.max(0, montantTotal - montantPaye);
  return montantPaye > 0 && restant === 0 ? StatutFacture.PAYEE : StatutFacture.EN_ATTENTE;
}

export async function enregistrerDevis(ordreId: string, data: unknown) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.devis");
  if (!acces.ok) return { error: acces.error };
  const d = (data ?? {}) as Record<string, unknown>;
  const lignesBrutes = Array.isArray(d.lignes) ? (d.lignes as LigneEntree[]) : [];

  // Les lignes régulières n'ont plus d'heures : la main-d'œuvre est une ligne
  // forfaitaire unique, saisie par son PRIX seulement, ajoutée en bas du devis.
  let mainOeuvreDepuisLignes = 0;
  const lignes = lignesBrutes
    .filter((ligne) => texte(ligne.designation))
    .map((ligne) => {
      const quantite = Math.max(0, nombre(ligne.quantite, 1));
      const prixUnitaire = Math.max(0, Math.round(nombre(ligne.prixUnitaire, 0)));
      const remise = Math.min(100, Math.max(0, nombre(ligne.remisePourcent, 0)));
      const montant = Math.round(quantite * prixUnitaire * (1 - remise / 100));
      const type = typeLigne(ligne.type);
      if (type === TypeLigneDevis.MAIN_OEUVRE) mainOeuvreDepuisLignes += montant;
      return {
        type,
        designation: String(ligne.designation).trim().slice(0, 300),
        reference: texte(ligne.reference)?.slice(0, 100) ?? null,
        quantite,
        unite: texte((ligne as Record<string, unknown>).unite) ?? (type === TypeLigneDevis.MAIN_OEUVRE ? "FORFAIT" : "UNIT"),
        prixUnitaire,
        remisePourcent: remise || null,
        montant,
      };
    })
    .filter((ligne) => ligne.type !== TypeLigneDevis.MAIN_OEUVRE);

  const mainOeuvreSaisie =
    d.mainOeuvre === undefined || d.mainOeuvre === null || d.mainOeuvre === ""
      ? null
      : Math.max(0, Math.round(nombre(d.mainOeuvre, 0)));
  const montantMainOeuvre = mainOeuvreSaisie ?? mainOeuvreDepuisLignes;

  const lignesFinales: {
    ordre: number;
    type: TypeLigneDevis;
    designation: string;
    reference: string | null;
    quantite: number;
    unite: string | null;
    prixUnitaire: number;
    remisePourcent: number | null;
    montant: number;
  }[] = lignes.map((ligne, index) => ({ ...ligne, ordre: index }));

  if (montantMainOeuvre > 0) {
    lignesFinales.push({
      ordre: lignesFinales.length,
      type: TypeLigneDevis.MAIN_OEUVRE,
      designation: "Main-d'œuvre",
      reference: null,
      quantite: 1,
      unite: "FORFAIT",
      prixUnitaire: montantMainOeuvre,
      remisePourcent: null,
      montant: montantMainOeuvre,
    });
  }

  if (lignesFinales.length === 0) {
    return { error: "Ajoutez au moins une ligne ou le montant de la main-d'œuvre." };
  }

  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      devis: { include: { lignes: { orderBy: { ordre: "asc" } } } },
      facture: true,
      bonsCommande: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };

  // Les deux taxes sont optionnelles, décidées par le contrôleur dans le devis.
  const tvaActive = d.tvaActive === true || d.tvaActive === "true";
  const irActive = d.irActive === true || d.irActive === "true";
  const tvaPourcent = tvaActive ? TAUX_TVA_DEVIS : 0;
  const retenuePourcent = irActive ? TAUX_IR_DEVIS : 0;
  const totalLignes = lignesFinales.reduce((somme, ligne) => somme + ligne.montant, 0);
  const totaux = calculerTotauxAjoutes(totalLignes, tvaPourcent, retenuePourcent);

  const montantPieces = lignesFinales
    .filter((ligne) => ligne.type === TypeLigneDevis.PIECE || ligne.type === TypeLigneDevis.FOURNITURE)
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const montantMainOeuvreTotal = lignesFinales
    .filter((ligne) => ligne.type === TypeLigneDevis.MAIN_OEUVRE || ligne.type === TypeLigneDevis.SERVICE)
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const validiteJours = Math.max(1, entier(d.validiteJours ?? ordre.devis?.validiteJours ?? 30, 30));
  const dateDevis = dateOuNull(d.dateDevis) ?? ordre.devis?.dateDevis ?? new Date();
  const dateValidite =
    dateOuNull(d.dateValidite) ??
    ordre.devis?.dateValidite ??
    new Date(dateDevis.getTime() + validiteJours * 86400000);
  const donnees = {
    dateDevis,
    dateValidite,
    validiteJours,
    statut: ordre.devis?.statut ?? ("BROUILLON" as const),
    objet: texte(d.objet),
    notes: texte(d.notes),
    conditions: texte(d.conditions),
    tvaPourcent,
    retenuePourcent,
    libelleRetenue: irActive ? LIBELLE_IR_DEVIS : null,
    montantHT: totaux.montantHT,
    montantTVA: totaux.tva,
    montantRetenue: totaux.ir,
    montantTTC: totaux.montantTTC,
    netAPayer: totaux.netAPayer,
  };

  // Le BC et la proforma éventuellement liés suivent le devis corrigé.
  const lignesBon = lignesFinales.map((ligne) => ({
    type: ligne.type,
    designation: ligne.designation,
    reference: ligne.reference,
    quantite: ligne.quantite,
    unite: ligne.unite,
    prixUnitaire: ligne.prixUnitaire,
    montant: ligne.montant,
  }));
  const lignesFacture = lignesFinales.map((ligne) => ({
    type: ligne.type,
    designation: ligne.designation,
    reference: ligne.reference,
    quantite: ligne.quantite,
    unite: ligne.unite,
    prixUnitaire: ligne.prixUnitaire,
    remisePourcent: ligne.remisePourcent,
    montant: ligne.montant,
  }));

  const resultat = await db.$transaction(async (tx) => {
    const devis = ordre.devis
      ? await tx.devis.update({
          where: { id: ordre.devis.id },
          data: { ...donnees, lignes: { deleteMany: {}, create: lignesFinales } },
        })
      : await tx.devis.create({
          data: {
            ...donnees,
            numero: await generateNumeroDevis(),
            ordreReparationId: ordreId,
            createdById: acces.userId,
            lignes: { create: lignesFinales },
          },
        });

    const bonLie = ordre.bonsCommande.find((bon) => bon.devisId === devis.id);
    if (bonLie) {
      await tx.bonCommande.update({
        where: { id: bonLie.id },
        data: {
          ...(texte(d.objet) ? { objet: texte(d.objet) } : {}),
          designation: lignesBon.map((ligne) => ligne.designation).join(" ; ").slice(0, 700),
          reference: lignesBon[0]?.reference ?? bonLie.reference,
          quantite: lignesBon.reduce((somme, ligne) => somme + ligne.quantite, 0),
          unite: lignesBon[0]?.unite ?? bonLie.unite,
          coutUnitaire: lignesBon[0]?.prixUnitaire ?? bonLie.coutUnitaire,
          montantHT: totaux.montantHT,
          montantTVA: totaux.tva,
          montantIR: totaux.ir,
          montantTTC: totaux.montantTTC,
          montant: totaux.montantTTC,
          lignes: lignesBon as unknown as Prisma.InputJsonValue,
        },
      });
    }

    // La proforma ou la facture finale (même déjà payée) suit le devis corrigé :
    // le solde est recalculé et la facture repasse « en attente » s'il reste un complément.
    if (ordre.facture) {
      const montantPaye = ordre.facture.montantPaye ?? 0;
      const statutFacture = statutFactureApresCorrection(
        ordre.facture.statut,
        totaux.montantTTC,
        montantPaye,
      );
      await tx.facture.update({
        where: { id: ordre.facture.id },
        data: {
          statut: statutFacture,
          lignes: lignesFacture as unknown as Prisma.InputJsonValue,
          montantPieces,
          montantMainOeuvre: montantMainOeuvreTotal,
          montantTotal: totaux.montantTTC,
          montantRestant: Math.max(0, totaux.montantTTC - montantPaye),
          tvaPourcent,
          retenuePourcent,
          libelleRetenue: irActive ? LIBELLE_IR_DEVIS : null,
          dateEcheance: dateValidite,
        },
      });
    }

    const etapesAvantDevis: EtapeProcessus[] = [EtapeProcessus.ENREGISTREMENT, EtapeProcessus.EXPERTISE];
    if (etapesAvantDevis.includes(ordre.etape)) {
      await tx.ordreReparation.update({ where: { id: ordreId }, data: { etape: EtapeProcessus.DEVIS } });
    }

    return devis;
  });

  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath(`/ordres/${ordreId}`);
  revalidatePath("/dossiers");
  revalidatePath("/controleur");
  revalidatePath("/dashboard");
  revalidatePath("/factures");
  return {
    data: {
      devisId: resultat.id,
      numero: resultat.numero,
      statut: resultat.statut,
      montantPieces,
      montantMainOeuvre: montantMainOeuvreTotal,
      montantHT: totaux.montantHT,
      montantTVA: totaux.tva,
      montantIR: totaux.ir,
      montantTTC: totaux.montantTTC,
    },
  };
}

export async function accepterDevis(ordreId: string) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.devis.accepter");
  if (!acces.ok) return { error: acces.error };
  const devis = await db.devis.findUnique({ where: { ordreReparationId: ordreId } });
  if (!devis) return { error: "Devis introuvable." };
  await db.devis.update({
    where: { id: devis.id },
    data: { statut: "ACCEPTE", decisionAt: new Date() },
  });
  await db.ordreReparation.update({ where: { id: ordreId }, data: { etape: EtapeProcessus.BON_COMMANDE } });
  revalidatePath(`/dossiers/${ordreId}`);
  return { data: { statut: "ACCEPTE" } };
}

export async function enregistrerBonCommande(ordreId: string, data: unknown) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.bc");
  if (!acces.ok) return { error: acces.error };
  const d = (data ?? {}) as Record<string, unknown>;
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      devis: { include: { lignes: { orderBy: { ordre: "asc" } } } },
      bonsCommande: true,
      facture: true,
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };
  const existant = ordre.bonsCommande[0];

  /**
   * Le bon de commande est le document qui formalise le périmètre validé par le
   * client (travaux + pièces) et autorise la suite. Le contrôleur peut le produire
   * directement : sans devis préalable, un devis accepté est créé depuis les lignes
   * du BC ; avec un devis existant, il est mis à jour et marqué accepté.
   */
  type LigneBc = {
    type: TypeLigneDevis;
    designation: string;
    reference: string | null;
    quantite: number;
    unite: string | null;
    prixUnitaire: number;
    montant: number;
  };

  const typesValides = new Set<string>(Object.values(TypeLigneDevis));
  const lignesSource = Array.isArray(d.lignes) ? d.lignes : [];
  let mainOeuvreDepuisLignes = 0;
  const lignesCalculees: (LigneBc | null)[] = lignesSource.map((brute): LigneBc | null => {
      const l = (brute ?? {}) as Record<string, unknown>;
      const designation = texte(l.designation);
      if (!designation) return null;
      const typeBrut = String(l.type ?? "PIECE").toUpperCase();
      const type = (typesValides.has(typeBrut) ? typeBrut : "PIECE") as TypeLigneDevis;
      const quantite = Math.max(0, Math.round(nombre(l.quantite ?? l.qte, 1) * 100) / 100);
      const prixUnitaire = Math.max(0, Math.round(nombre(l.prixUnitaire ?? l.pu, 0)));
      const montant = Math.round(quantite * prixUnitaire);
      if (type === TypeLigneDevis.MAIN_OEUVRE) mainOeuvreDepuisLignes += montant;
      return {
        type,
        designation: designation.slice(0, 300),
        reference: texte(l.reference)?.slice(0, 100) ?? null,
        quantite,
        unite: texte(l.unite) ?? (type === TypeLigneDevis.MAIN_OEUVRE ? "H" : "UNIT"),
        prixUnitaire,
        montant,
      };
  });
  let lignes: LigneBc[] = lignesCalculees
    .filter((l): l is LigneBc => l !== null)
    .filter((ligne) => ligne.type !== TypeLigneDevis.MAIN_OEUVRE);

  // Compatibilité avec l’ancien formulaire mono-ligne.
  if (lignes.length === 0 && mainOeuvreDepuisLignes === 0 && nombre(d.mainOeuvre, 0) <= 0) {
    const designation = texte(d.designation) ?? texte(d.objet) ?? ordre.devis?.objet ?? "Travaux de réparation";
    const quantite = Math.max(0, nombre(d.quantite, 1));
    const prixUnitaire = Math.max(0, Math.round(nombre(d.coutUnitaire, 0)));
    lignes = [
      {
        type: TypeLigneDevis.PIECE,
        designation: designation.slice(0, 300),
        reference: texte(d.reference),
        quantite,
        unite: texte(d.unite) ?? "UNIT",
        prixUnitaire,
        montant: Math.round(quantite * prixUnitaire),
      },
    ];
  }
  if (lignes.length > 12) {
    return { error: "Le bon de commande accepte 12 lignes de travaux ou de pièces maximum (hors main-d'œuvre). Regroupez les petites prestations." };
  }
  // Main-d'œuvre forfaitaire : prix unique saisi par le contrôleur, sans heures.
  const mainOeuvreSaisie =
    d.mainOeuvre === undefined || d.mainOeuvre === null || d.mainOeuvre === ""
      ? mainOeuvreDepuisLignes
      : Math.max(0, Math.round(nombre(d.mainOeuvre, 0)));
  const montantMainOeuvre = mainOeuvreSaisie;
  if (montantMainOeuvre > 0) {
    lignes.push({
      type: TypeLigneDevis.MAIN_OEUVRE,
      designation: "Main-d'œuvre",
      reference: null,
      quantite: 1,
      unite: "FORFAIT",
      prixUnitaire: montantMainOeuvre,
      montant: montantMainOeuvre,
    });
  }
  if (lignes.length === 0) {
    return { error: "Ajoutez au moins une ligne de travaux ou de pièce, ou le montant de la main-d'œuvre." };
  }

  // TVA (19,25 %) et IR (5,5 %) optionnels, ajoutés au total HT si cochés.
  const tvaActive = d.tvaActive === true || d.tvaActive === "true" || nombre(d.montantTVA, 0) > 0;
  const irActive = d.irActive === true || d.irActive === "true" || nombre(d.montantIR, 0) > 0;
  const tvaPourcent = tvaActive ? TAUX_TVA_DEVIS : 0;
  const retenuePourcent = irActive ? TAUX_IR_DEVIS : 0;
  const totalLignes = lignes.reduce((somme, l) => somme + l.montant, 0);
  const totaux = calculerTotauxAjoutes(totalLignes, tvaPourcent, retenuePourcent);
  const montantHT = totaux.montantHT;
  const montantTVA = totaux.tva;
  const montantIR = totaux.ir;
  const montantTTC = totaux.montantTTC;
  const montant = montantTTC;

  const numero = texte(d.numero) ?? existant?.numero ?? `BC-${ordre.numeroOR.replace(/^OR-/, "")}`;
  const source = texte(d.source) === "EMAIL" ? SourceBonCommande.EMAIL : SourceBonCommande.PRESENTIEL;
  const objet = texte(d.objet) ?? texte(d.designation) ?? ordre.devis?.objet ?? "Réparation du véhicule";
  const dateCommande = dateOuNull(d.dateCommande) ?? dateOuNull(d.dateBon) ?? new Date();

  let fichierData: Uint8Array<ArrayBuffer> | undefined;
  const fichierNom = texte(d.fichierNom);
  const fichierType = texte(d.fichierType);
  let fichierTaille: number | undefined;
  if (typeof d.fichierData === "string" && d.fichierData.startsWith("data:")) {
    const virgule = d.fichierData.indexOf(",");
    if (virgule > 0) {
      const buffer = Buffer.from(d.fichierData.slice(virgule + 1), "base64");
      if (buffer.length > 8 * 1024 * 1024) return { error: "Le scan du bon de commande dépasse 8 Mo." };
      fichierData = buffer;
      fichierTaille = buffer.length;
    }
  }

  const lignesDevis = lignes.map((l, index) => ({
    ordre: index,
    type: l.type,
    designation: l.designation,
    reference: l.reference,
    quantite: l.quantite,
    unite: l.unite,
    prixUnitaire: l.prixUnitaire,
    montant: l.montant,
  }));
  const lignesFacture = lignes.map((l) => ({
    type: l.type,
    designation: l.designation,
    reference: l.reference,
    quantite: l.quantite,
    unite: l.unite,
    prixUnitaire: l.prixUnitaire,
    montant: l.montant,
  }));
  const montantPiecesFacture = lignes
    .filter((l) => l.type === TypeLigneDevis.PIECE || l.type === TypeLigneDevis.FOURNITURE)
    .reduce((somme, l) => somme + l.montant, 0);
  const montantMainOeuvreFacture = lignes
    .filter((l) => l.type === TypeLigneDevis.MAIN_OEUVRE || l.type === TypeLigneDevis.SERVICE)
    .reduce((somme, l) => somme + l.montant, 0);
  const donneesDevis = {
    objet,
    statut: "ACCEPTE" as const,
    decisionAt: ordre.devis?.decisionAt ?? new Date(),
    dateDevis: ordre.devis?.dateDevis ?? dateCommande,
    tvaPourcent,
    retenuePourcent,
    libelleRetenue: irActive ? LIBELLE_IR_DEVIS : null,
    montantHT,
    montantTVA,
    montantRetenue: montantIR,
    montantTTC,
    netAPayer: montantTTC,
    conditions: ordre.devis?.conditions ?? "Bon de commande validé par le client : périmètre des travaux et pièces.",
  };
  const numeroDevis = ordre.devis ? null : await generateNumeroDevis();

  const donneesBon = {
    numero,
    dateBon: dateCommande,
    dateCommande,
    source,
    objet,
    codeFournisseur: texte(d.codeFournisseur),
    codeMagasin: texte(d.codeMagasin),
    utilisateur: texte(d.utilisateur),
    numeroORClient: texte(d.numeroORClient),
    vin: texte(d.vin) ?? ordre.vehicle.numeroChassis,
    immatriculation: texte(d.immatriculation) ?? ordre.vehicle.matricule,
    adresseLivraison: texte(d.adresseLivraison) ?? ordre.vehicle.client.adresse,
    reference: lignes[0]?.reference ?? texte(d.reference),
    designation: lignes.map((l) => l.designation).join(" ; ").slice(0, 700),
    quantite: lignes.reduce((s, l) => s + l.quantite, 0),
    unite: lignes[0]?.unite ?? "UNIT",
    coutUnitaire: lignes[0]?.prixUnitaire ?? null,
    montantHT,
    montantTVA,
    montantIR,
    montantTTC,
    montant,
    lignes: lignes as unknown as Prisma.InputJsonValue,
    dateSignature: dateOuNull(d.dateSignature) ?? new Date(),
    signatureClient: null,
    notes: texte(d.notes),
    statut: "RECU" as const,
    fichierNom,
    fichierType,
    fichierTaille,
    fichierData,
  };

  try {
    const resultat = await db.$transaction(async (tx) => {
      let devisId = ordre.devis?.id ?? null;
      let devisNumero = ordre.devis?.numero ?? null;

      if (ordre.devis) {
        await tx.devis.update({
          where: { id: ordre.devis.id },
          data: {
            ...donneesDevis,
            lignes: { deleteMany: {}, create: lignesDevis },
          },
        });
      } else {
        const nouveauDevis = await tx.devis.create({
          data: {
            ...donneesDevis,
            numero: numeroDevis!,
            ordreReparationId: ordreId,
            createdById: acces.userId,
            lignes: { create: lignesDevis },
          },
          select: { id: true, numero: true },
        });
        devisId = nouveauDevis.id;
        devisNumero = nouveauDevis.numero;
      }

      const bon = existant
        ? await tx.bonCommande.update({
            where: { id: existant.id },
            data: { ...donneesBon, devisId },
          })
        : await tx.bonCommande.create({
            data: {
              ...donneesBon,
              clientId: ordre.vehicle.client.id,
              ordreReparationId: ordreId,
              devisId,
              createdById: acces.userId,
            },
          });

      // Proforma ou facture finale (même déjà payée) : elles suivent le BC / devis validé.
      if (ordre.facture) {
        const montantPaye = ordre.facture.montantPaye ?? 0;
        const statutFacture = statutFactureApresCorrection(
          ordre.facture.statut,
          montantTTC,
          montantPaye,
        );
        await tx.facture.update({
          where: { id: ordre.facture.id },
          data: {
            statut: statutFacture,
            lignes: lignesFacture as unknown as Prisma.InputJsonValue,
            montantPieces: montantPiecesFacture,
            montantMainOeuvre: montantMainOeuvreFacture,
            montantTotal: montantTTC,
            montantRestant: Math.max(0, montantTTC - montantPaye),
            tvaPourcent,
            retenuePourcent,
            libelleRetenue: irActive ? LIBELLE_IR_DEVIS : null,
            ...(ordre.devis?.dateValidite ? { dateEcheance: ordre.devis.dateValidite } : {}),
          },
        });
      }

      await tx.ordreReparation.update({
        where: { id: ordreId },
        data: { etape: EtapeProcessus.PROFORMA },
      });

      return { bonCommandeId: bon.id, numero: bon.numero, devisId, devisNumero, devisCree: !ordre.devis };
    });

    revalidatePath(`/dossiers/${ordreId}`);
    revalidatePath(`/ordres/${ordreId}`);
    revalidatePath("/dossiers");
    revalidatePath("/controleur");
    revalidatePath("/dashboard");
    revalidatePath("/factures");
    return { data: { ...resultat, lignes: lignes.length } };
  } catch (erreur) {
    console.error("Enregistrement du bon de commande impossible:", erreur);
    const code = erreur instanceof Prisma.PrismaClientKnownRequestError ? erreur.code : null;
    return {
      error:
        code === "P2002"
          ? "Ce numéro de bon de commande est déjà utilisé. Choisissez un autre numéro."
          : "Enregistrement du bon de commande impossible (base de données).",
    };
  }
}

export async function genererProforma(ordreId: string) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.proforma.generer");
  if (!acces.ok) return { error: acces.error };
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      devis: { include: { lignes: true } },
      facture: true,
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };
  if (!ordre.devis) return { error: "Devis introuvable." };
  if (ordre.facture && ordre.facture.statut !== "PROFORMA") {
    return { error: "Une facture définitive existe déjà pour ce dossier." };
  }
  if (ordre.facture?.statut === "PROFORMA") {
    return { data: { factureId: ordre.facture.id, numero: ordre.facture.proformaNumero ?? ordre.facture.numeroFacture, dejaExistante: true } };
  }

  const numero = await genererNumeroFacturePourClient(ordre.vehicle.client.id);
  const lignes = ordre.devis.lignes.map((ligne) => ({
    type: ligne.type,
    designation: ligne.designation,
    reference: ligne.reference,
    quantite: Number(ligne.quantite),
    prixUnitaire: ligne.prixUnitaire,
    remisePourcent: ligne.remisePourcent,
    montant: ligne.montant,
  }));
  const montantPieces = lignes
    .filter((ligne) => ligne.type === TypeLigneDevis.PIECE || ligne.type === TypeLigneDevis.FOURNITURE)
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const montantMainOeuvre = lignes
    .filter((ligne) => ligne.type === TypeLigneDevis.MAIN_OEUVRE || ligne.type === TypeLigneDevis.SERVICE)
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const montantTotal = ordre.devis.montantTTC || ordre.devis.netAPayer;

  const facture = await db.facture.create({
    data: {
      numeroFacture: numero,
      proformaNumero: numero,
      dateProforma: new Date(),
      ordreReparationId: ordreId,
      clientId: ordre.vehicle.client.id,
      montantPieces,
      montantMainOeuvre,
      montantTotal,
      montantPaye: 0,
      montantRestant: montantTotal,
      statut: "PROFORMA",
      lignes,
      tvaPourcent: ordre.devis.tvaPourcent,
      retenuePourcent: ordre.devis.retenuePourcent,
      libelleRetenue: ordre.devis.libelleRetenue,
      dateEcheance: ordre.devis.dateValidite,
    },
  });
  await db.ordreReparation.update({ where: { id: ordreId }, data: { etape: EtapeProcessus.PROFORMA } });
  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath("/factures");
  return { data: { factureId: facture.id, numero } };
}

export async function validerProforma(ordreId: string) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.proforma.valider");
  if (!acces.ok) return { error: acces.error };
  const facture = await db.facture.findUnique({ where: { ordreReparationId: ordreId } });
  if (!facture || facture.statut !== "PROFORMA") return { error: "Proforma introuvable ou déjà validée." };
  await db.ordreReparation.update({
    where: { id: ordreId },
    data: { etape: EtapeProcessus.TRAVAUX, statut: "EN_COURS" },
  });
  revalidatePath(`/dossiers/${ordreId}`);
  return { data: { etape: "TRAVAUX" } };
}

export async function facturerDossier(ordreId: string) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR], "dossier.facture");
  if (!acces.ok) return { error: acces.error };
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      facture: true,
      devis: { include: { lignes: true } },
      picklists: { include: { items: { include: { piece: true } } } },
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };
  if (!ordre.facture) return { error: "Générez d'abord la proforma." };
  if (ordre.etape !== EtapeProcessus.TRAVAUX && ordre.etape !== EtapeProcessus.PROFORMA) {
    return { error: "Les travaux doivent être en cours ou terminés." };
  }

  // Le picklist validé est la source de vérité des pièces réellement posées.
  const picklistsValides = ordre.picklists.filter((pk) => pk.statut === "SIGNE" || pk.statut === "DELIVRE");
  if (picklistsValides.length === 0) {
    return {
      error: "Validez d'abord le picklist : il doit être approuvé par l'admin, signé par le contrôleur et livré avant la facture finale.",
    };
  }

  const lignes: {
    type: string;
    designation: string;
    reference: string | null;
    quantite: number;
    prixUnitaire: number;
    montant: number;
  }[] = [];
  for (const picklist of picklistsValides) {
    for (const item of picklist.items) {
      lignes.push({
        type: "PIECE",
        designation: item.piece.designation,
        reference: item.piece.codeBarre,
        quantite: item.quantite,
        prixUnitaire: item.prixUnitaire,
        montant: item.quantite * item.prixUnitaire,
      });
    }
  }

  // La main-d'œuvre facturée est le forfait saisi par le contrôleur dans le
  // devis (prix unique). Les anciens dossiers sans forfait retombent sur les
  // montants de main-d'œuvre des picklists.
  const lignesDevis = ordre.devis?.lignes ?? [];
  const mainOeuvreForfait = lignesDevis
    .filter((ligne) => ligne.type === TypeLigneDevis.MAIN_OEUVRE)
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  if (mainOeuvreForfait > 0) {
    lignes.push({
      type: "MAIN_OEUVRE",
      designation: "Main-d'œuvre — forfait validé au devis",
      reference: ordre.devis?.numero ?? null,
      quantite: 1,
      prixUnitaire: mainOeuvreForfait,
      montant: mainOeuvreForfait,
    });
  } else {
    for (const picklist of picklistsValides) {
      if (picklist.montantMainOeuvre > 0) {
        lignes.push({
          type: "MAIN_OEUVRE",
          designation: `Main d'œuvre — ${picklist.mecanicienNom} (${picklist.numeroPicklist})`,
          reference: picklist.numeroPicklist,
          quantite: 1,
          prixUnitaire: picklist.montantMainOeuvre,
          montant: picklist.montantMainOeuvre,
        });
      }
    }
  }
  if (lignes.length === 0) return { error: "Le picklist validé ne contient aucune ligne facturable." };

  const montantPieces = lignes
    .filter((ligne) => ligne.type === "PIECE")
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const montantMainOeuvre = lignes
    .filter((ligne) => ligne.type === "MAIN_OEUVRE")
    .reduce((somme, ligne) => somme + ligne.montant, 0);
  const totalLignes = lignes.reduce((somme, ligne) => somme + ligne.montant, 0);
  const tvaPourcent = Number(ordre.facture.tvaPourcent ?? ordre.devis?.tvaPourcent ?? 0);
  const retenuePourcent = Number(ordre.facture.retenuePourcent ?? ordre.devis?.retenuePourcent ?? 0);
  const libelleRetenue = ordre.facture.libelleRetenue ?? ordre.devis?.libelleRetenue ?? LIBELLE_IR_DEVIS;
  const totaux = calculerTotauxAjoutes(totalLignes, tvaPourcent, retenuePourcent);

  const numero = await genererNumeroFacturePourClient(ordre.vehicle.client.id);
  const montantPaye = ordre.facture.montantPaye ?? 0;
  await db.facture.update({
    where: { id: ordre.facture.id },
    data: {
      numeroFacture: numero,
      statut: "EN_ATTENTE",
      dateEmission: new Date(),
      lignes,
      montantPieces,
      montantMainOeuvre,
      montantTotal: totaux.netAPayer,
      montantRestant: Math.max(0, totaux.netAPayer - montantPaye),
      tvaPourcent,
      retenuePourcent,
      libelleRetenue,
    },
  });
  await db.ordreReparation.update({ where: { id: ordreId }, data: { etape: EtapeProcessus.FACTURE } });
  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath("/factures");
  return { data: { numero, montant: totaux.netAPayer } };
}

export async function enregistrerBordereau(ordreId: string, data: unknown) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR, Role.MAGASINIER], "dossier.bordereau");
  if (!acces.ok) return { error: acces.error };
  const d = (data ?? {}) as Record<string, unknown>;
  const ordre = await db.ordreReparation.findUnique({
    where: { id: ordreId },
    include: {
      vehicle: { include: { client: true } },
      ficheEnregistrement: true,
      devis: { include: { lignes: true } },
      picklists: { include: { items: { include: { piece: true } } } },
      bordereauLivraison: true,
    },
  });
  if (!ordre) return { error: "Dossier introuvable." };

  const pieces = new Map<string, { reference: string; designation: string; quantite: number }>();
  for (const picklist of ordre.picklists) {
    for (const item of picklist.items) {
      const reference = item.piece?.codeBarre ?? "//";
      const existante = pieces.get(reference);
      if (existante) existante.quantite += item.quantite;
      else pieces.set(reference, { reference, designation: item.piece?.designation ?? "Pièce", quantite: item.quantite });
    }
  }
  if (pieces.size === 0 && ordre.devis) {
    for (const ligne of ordre.devis.lignes) {
      if (ligne.type !== TypeLigneDevis.PIECE && ligne.type !== TypeLigneDevis.FOURNITURE) continue;
      pieces.set(ligne.reference ?? ligne.designation, {
        reference: ligne.reference ?? "//",
        designation: ligne.designation,
        quantite: Number(ligne.quantite),
      });
    }
  }
  const lignes = Array.from(pieces.values());
  const numero = ordre.bordereauLivraison?.numero ?? (await generateNumeroBordereau());
  const donnees = {
    numero,
    dateLivraison: dateOuNull(d.dateLivraison) ?? new Date(),
    service: texte(d.service) ?? ordre.serviceDorigine ?? ordre.ficheEnregistrement?.service,
    lignes,
    observation: texte(d.observation) ?? "Après réparation nous avons rien remarqué comme défaut.",
    clientNom: texte(d.clientNom) ?? `${ordre.vehicle.client.prenom} ${ordre.vehicle.client.nom}`.trim(),
    // Signatures client et chauffeur : apposées manuellement sur la fiche imprimée.
    signatureClient: null,
    signatureVigile: texte(d.signatureVigile),
    livrePar: texte(d.livrePar),
    statut: "LIVRE" as const,
  };
  const bordereau = ordre.bordereauLivraison
    ? await db.bordereauLivraison.update({ where: { id: ordre.bordereauLivraison.id }, data: donnees })
    : await db.bordereauLivraison.create({
        data: { ...donnees, ordreReparationId: ordreId, createdById: acces.userId },
      });
  await db.ordreReparation.update({
    where: { id: ordreId },
    data: { etape: EtapeProcessus.LIVRAISON, dateSortie: new Date(), statut: "CLOTURE" },
  });
  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath(`/ordres/${ordreId}`);
  revalidatePath("/dossiers");
  return { data: { bordereauId: bordereau.id, numero: bordereau.numero } };
}
