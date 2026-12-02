"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { exigerRole } from "./guard";
import { EtapeProcessus, Prisma, Role, StatutPanne, TypeVehicule } from "@prisma/client";
import {
  generateNumeroExpertise,
  generateNumeroFicheEnregistrement,
  generateNumeroOR,
} from "@/lib/utils/numbering";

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
  const acces = await exigerRole(ROLES_RECEPTION);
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
    const client = await db.client.upsert({
      where: { telephone },
      update: {
        nom,
        prenom: texte(d.clientPrenom) ?? "",
        email: texte(d.clientEmail),
        adresse: texte(d.clientAdresse),
      },
      create: {
        nom,
        prenom: texte(d.clientPrenom) ?? "",
        telephone,
        email: texte(d.clientEmail),
        adresse: texte(d.clientAdresse),
      },
    });

    const vehicle = await db.vehicle.upsert({
      where: { matricule: immatriculation },
      update: {
        marque,
        modele: texte(d.vehiculeModele) ?? "",
        numeroChassis: texte(d.numeroChassis),
        typeVehicule: typeVehiculeDepuis(d.typeVehicule),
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

/** Enregistre / met à jour le rapport d'expertise et avance le dossier au devis. */
export async function enregistrerExpertise(ordreId: string, data: unknown) {
  const acces = await exigerRole(ROLES_ATELIER);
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

  await db.ordreReparation.update({
    where: { id: ordreId },
    data: { etape: EtapeProcessus.DEVIS },
  });

  revalidatePath(`/dossiers/${ordreId}`);
  revalidatePath("/dossiers");
  revalidatePath("/dashboard");
  return { data: { ficheId: fiche.id, numero: fiche.numero } };
}

/** Charge un dossier complet pour l'espace de travail. */
export async function getDossierById(ordreId: string) {
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR, Role.RECEPTIONNISTE, Role.MAGASINIER]);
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
              heures: ligne.heures ? Number(ligne.heures) : null,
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
  const acces = await exigerRole([Role.ADMIN, Role.CONTROLEUR, Role.RECEPTIONNISTE, Role.MAGASINIER]);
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
