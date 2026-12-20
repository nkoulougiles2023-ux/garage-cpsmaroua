import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { requireRole } from "@/lib/auth-utils";
import { getPosteReception } from "@/lib/queries/postes";
import { PosteHero } from "@/components/postes/poste-hero";
import { FicheLigne } from "@/components/postes/fiche-registre";
import { ClientEditDialog } from "@/components/postes/client-edit-dialog";
import { nomClient } from "@/lib/utils/nom-client";

export const dynamic = "force-dynamic";

function nomComplet(client: { prenom?: string | null; nom?: string | null }) {
  return nomClient(client);
}

function dateCourte(valeur: Date | string) {
  return new Date(valeur).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

export default async function ReceptionDashboardPage() {
  await requireRole(["ADMIN", "RECEPTIONNISTE"]);
  const stats = await getPosteReception();

  const dateJour = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Douala",
  }).format(new Date());

  const aEtablirFiche = stats.dossiersSansFiche;
  const aExpertiser = stats.dossiersAExpertiser;
  const picklistsACreer = stats.picklistsACreer;
  const comptePicklist = (statut: string) =>
    stats.picklistsParStatut.find((p) => p.statut === statut)?._count._all ?? 0;
  const picklistsASuivre =
    comptePicklist("EN_ATTENTE") + comptePicklist("APPROUVE_ADMIN");

  const premierSansFiche = aEtablirFiche[0];
  const premierAExpertiser =
    aExpertiser.find((o) => o.ficheEnregistrement) ?? aExpertiser[0];
  const orEnEnregistrement = stats.ordresActifs.filter((o) => o.etape === "ENREGISTREMENT").length;
  const orEnBonCommande = stats.ordresActifs.filter((o) => o.etape === "BON_COMMANDE").length;

  const priorites: { numero: string; titre: string; sousTitre: string; href: string }[] = [];
  if (premierSansFiche) {
    priorites.push({
      numero: "01",
      titre: `${aEtablirFiche.length} fiche${aEtablirFiche.length > 1 ? "s" : ""} de contrôle d'entrée à établir`,
      sousTitre: `Commencer par ${premierSansFiche.numeroOR} — ${premierSansFiche.vehicle.matricule}, ${nomComplet(premierSansFiche.vehicle.client)}.`,
      href: `/dossiers/${premierSansFiche.id}/fiche`,
    });
  }
  if (premierAExpertiser) {
    priorites.push({
      numero: "02",
      titre: `${aExpertiser.length} expertise${aExpertiser.length > 1 ? "s" : ""} à établir`,
      sousTitre: `Rapport d'expertise et diagnostic atelier — ${premierAExpertiser.numeroOR}.`,
      href: `/dossiers/${premierAExpertiser.id}?onglet=expertise`,
    });
  }
  if (picklistsACreer.length > 0) {
    priorites.push({
      numero: "10",
      titre: `${picklistsACreer.length} picklist${picklistsACreer.length > 1 ? "s" : ""} à créer`,
      sousTitre: `Dossiers en travaux ou facturation sans bon de sortie pièces — ${picklistsACreer[0].numeroOR}.`,
      href: "/picklists/nouveau",
    });
  }
  if (picklistsASuivre > 0) {
    priorites.push({
      numero: "10",
      titre: `${picklistsASuivre} picklist${picklistsASuivre > 1 ? "s" : ""} à suivre`,
      sousTitre: "Approbation, signature ou remise des pièces en attente.",
      href: "/picklists",
    });
  }

  return (
    <div className="space-y-0 pb-16">
      <PosteHero
        eyebrow="Poste réception · fiches 01 · 02 · 03 · 09 · 10"
        title="Poste réception."
        subtitle="L'entrée du véhicule, l'expertise et le diagnostic, l'ordre de réparation et le bon de sortie pièces — vos cinq fiches, rien de plus."
        dateLabel={`${dateJour.charAt(0).toUpperCase()}${dateJour.slice(1)}`}
        stats={[
          { label: "Dossiers actifs", value: stats.ordresActifs.length },
          { label: "Fiches 01 à établir", value: aEtablirFiche.length },
          { label: "Expertises à établir", value: aExpertiser.length },
          { label: "Picklists à suivre", value: picklistsASuivre },
        ]}
        actions={[
          { label: "Nouvelle fiche 01", href: "/dossiers/nouveau", primary: true },
          { label: "Clients", href: "#clients" },
        ]}
      />

      {/* À traiter maintenant */}
      <section className="poste-section" aria-labelledby="titre-a-traiter">
        <div className="poste-section__head">
          <div>
            <h2 id="titre-a-traiter" className="poste-section__title">
              À traiter maintenant
            </h2>
            <p className="poste-section__note">
              Les gestes qui débloquent le flux, uniquement parmi vos cinq fiches.
            </p>
          </div>
          {priorites.length > 0 && (
            <span className="poste-section__note">
              {priorites.length} priorité{priorites.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
        {priorites.length === 0 ? (
          <div className="poste-empty">
            <span className="poste-empty__icon" aria-hidden="true">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <span>
              Aucune fiche en attente — vos cinq fiches sont à jour. Les prochaines fiches arriveront avec les nouveaux dossiers.
            </span>
          </div>
        ) : (
          <div className="priorite-grid">
            {priorites.map((p) => (
              <Link key={`${p.numero}-${p.href}`} href={p.href} className="priorite-item">
                <span className="priorite-item__num" aria-hidden="true">
                  {p.numero}
                </span>
                <span className="priorite-item__text">
                  <span className="priorite-item__title block">{p.titre}</span>
                  <span className="priorite-item__sub block">{p.sousTitre}</span>
                </span>
                <span className="priorite-item__arrow" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Registre des fiches */}
      <section className="poste-section" aria-labelledby="titre-vos-fiches">
        <div className="poste-section__head">
          <div>
            <h2 id="titre-vos-fiches" className="poste-section__title">
              Vos fiches
            </h2>
            <p className="poste-section__note">
              Le dossier papier CPS, dans l&apos;ordre : 01, 02, 03, 09, 10. Chaque ligne ouvre la fiche ou son PDF.
            </p>
          </div>
          <Link href="/dossiers" className="poste-link">
            Tous les dossiers
          </Link>
        </div>

        <div className="poste-panel poste-panel--table">
          <FicheLigne
            numero="01"
            titre="Fiche de contrôle d'entrée véhicule"
            description="Identité du client, état du véhicule à l'entrée, pannes déclarées et accessoires. La fiche 01 et l'OR sont générés avec le dossier."
            stats={[
              { value: stats.fichesTotal, label: "établies" },
              { value: stats.fichesMois, label: "ce mois" },
              { value: aEtablirFiche.length, label: "à établir", ton: aEtablirFiche.length > 0 ? "attention" : "ok" },
            ]}
            attention={aEtablirFiche.length > 0}
            recents={stats.fichesRecentes.slice(0, 2).map((f) => ({
              libelle: f.numero,
              meta: `${f.ordreReparation.numeroOR} · ${f.ordreReparation.vehicle.matricule} · ${nomComplet(f.ordreReparation.vehicle.client)}`,
              href: `/dossiers/${f.ordreReparation.id}?onglet=fiche`,
              pdf: `/api/pdf/processus/fiche-enregistrement/${f.id}`,
            }))}
            actions={
              premierSansFiche
                ? [
                    { label: "Établir la fiche 01", href: `/dossiers/${premierSansFiche.id}/fiche`, primaire: true },
                    { label: "Nouvelle fiche", href: "/dossiers/nouveau" },
                  ]
                : [{ label: "Nouvelle fiche 01", href: "/dossiers/nouveau", primaire: true }]
            }
          />

          <FicheLigne
            numero="02"
            titre="Rapport d'expertise technique"
            description="Examen par organe, constats, analyse, recommandations et conclusion. L'expertise se saisit dans le dossier du véhicule."
            stats={[
              { value: stats.expertisesTotal, label: "rapports établis" },
              { value: aExpertiser.length, label: "à établir", ton: aExpertiser.length > 0 ? "attention" : "ok" },
            ]}
            attention={aExpertiser.length > 0}
            recents={stats.expertisesRecentes.slice(0, 2).map((f) => ({
              libelle: f.numero,
              meta: `${f.ordreReparation.numeroOR} · ${f.ordreReparation.vehicle.matricule}`,
              href: `/dossiers/${f.ordreReparation.id}?onglet=expertise`,
              pdf: `/api/pdf/processus/expertise/${f.id}`,
            }))}
            actions={[
              premierAExpertiser
                ? { label: "Ouvrir l'expertise", href: `/dossiers/${premierAExpertiser.id}?onglet=expertise`, primaire: true }
                : { label: "Ouvrir les dossiers", href: "/dossiers", primaire: true },
            ]}
          />

          <FicheLigne
            numero="03"
            titre="Fiche de diagnostic atelier"
            description="Type d'intervention, tâches prévues, accessoires entrés et sortis, contrôle final et réception. Elle complète le rapport d'expertise."
            stats={[
              { value: stats.expertisesTotal, label: "diagnostics établis" },
              { value: aExpertiser.length, label: "à établir", ton: aExpertiser.length > 0 ? "attention" : "ok" },
            ]}
            attention={aExpertiser.length > 0}
            recents={stats.expertisesRecentes.slice(0, 2).map((f) => ({
              libelle: `${f.numero}-D`,
              meta: `${f.ordreReparation.numeroOR} · ${f.ordreReparation.vehicle.matricule}`,
              href: `/dossiers/${f.ordreReparation.id}?onglet=expertise`,
              pdf: `/api/pdf/processus/diagnostic/${f.id}`,
            }))}
            actions={[
              premierAExpertiser
                ? { label: "Ouvrir le diagnostic", href: `/dossiers/${premierAExpertiser.id}?onglet=expertise`, primaire: true }
                : { label: "Ouvrir les dossiers", href: "/dossiers", primaire: true },
            ]}
          />

          <FicheLigne
            numero="09"
            titre="Ordre de réparation"
            description="Le document de lancement de l'atelier : véhicule, chauffeur, service, kilométrage et pannes. Il est généré avec la fiche 01 et reste imprimable à tout moment."
            stats={[
              { value: stats.ordresActifs.length, label: "OR actifs" },
              { value: orEnEnregistrement, label: "en enregistrement" },
              { value: orEnBonCommande, label: "en bon de commande" },
            ]}
            recents={stats.ordresActifs.slice(0, 2).map((o) => ({
              libelle: o.numeroOR,
              meta: `${o.vehicle.matricule} · ${o.vehicle.marque} · ${dateCourte(o.dateEntree)}`,
              href: `/ordres/${o.id}`,
              pdf: `/api/pdf/or/${o.id}`,
            }))}
            actions={[
              { label: "Voir les OR", href: "/ordres", primaire: true },
              { label: "Dossiers", href: "/dossiers" },
            ]}
          />

          <FicheLigne
            numero="10"
            titre="Bon de sortie pièces (picklist)"
            description="Liste des pièces et de la main-d'œuvre sorties pour le véhicule. À créer avant les travaux, puis suivre l'approbation, la signature et la remise."
            stats={[
              { value: stats.picklistsTotales, label: "picklists" },
              { value: comptePicklist("DELIVRE"), label: "livrées", ton: comptePicklist("DELIVRE") > 0 ? "ok" : "neutre" },
              { value: picklistsASuivre, label: "à suivre", ton: picklistsASuivre > 0 ? "attention" : "ok" },
              { value: picklistsACreer.length, label: "à créer", ton: picklistsACreer.length > 0 ? "attention" : "neutre" },
            ]}
            attention={picklistsASuivre > 0 || picklistsACreer.length > 0}
            recents={stats.picklistsRecentes.slice(0, 2).map((p) => {
              const prete = Boolean(p.signatureAdmin) && ["SIGNE", "DELIVRE"].includes(p.statut);
              return {
                libelle: p.numeroPicklist,
                meta: `${p.ordreReparation.numeroOR} · ${p.mecanicienNom} · ${p.montantTotal.toLocaleString("fr-FR")} FCFA`,
                href: "/picklists",
                pdf: prete ? `/api/pdf/picklist/${p.id}` : undefined,
              };
            })}
            actions={[
              { label: "Créer une picklist", href: "/picklists/nouveau", primaire: true },
              { label: "Voir les picklists", href: "/picklists" },
            ]}
          />
        </div>
      </section>

      {/* Clients modifiables */}
      <section id="clients" className="poste-section scroll-mt-24" aria-labelledby="titre-clients">
        <div className="poste-section__head">
          <div>
            <h2 id="titre-clients" className="poste-section__title">
              Clients récents
            </h2>
            <p className="poste-section__note">
              Mettez à jour une coordonnée sans repasser par le dossier : la fiche client, la fiche 01 et l&apos;expertise sont synchronisées.
            </p>
          </div>
          <span className="poste-section__note">{stats.clientsTotal} clients au fichier</span>
        </div>

        <div className="poste-panel">
          <div className="poste-panel__head">
            <div>
              <p className="poste-panel__title">Derniers clients enregistrés</p>
              <p className="poste-panel__sub">
                Les modifications sont enregistrées immédiatement ; les fiches déjà imprimées ne changent pas.
              </p>
            </div>
            <Link href="/dossiers/nouveau" className="poste-link">
              Nouveau client via la fiche 01
            </Link>
          </div>
          {stats.clientsRecents.length === 0 ? (
            <div className="poste-empty m-4">
              <span>Aucun client enregistré pour l&apos;instant.</span>
            </div>
          ) : (
            <div>
              {stats.clientsRecents.map((client) => (
                <div key={client.id} className="client-row">
                  <div className="min-w-0">
                    <p className="client-row__name">{client.prenom} {client.nom}</p>
                    <p className="client-row__meta">
                      {client.telephone}
                      {client.email ? ` · ${client.email}` : ""}
                      {client.adresse ? ` · ${client.adresse}` : ""}
                      {client.vehicles.length > 0 && (
                        <span className="client-row__plates">
                          {client.vehicles.map((v) => (
                            <span key={v.id} className="client-row__plate">
                              {v.matricule}
                            </span>
                          ))}
                        </span>
                      )}
                    </p>
                  </div>
                  <ClientEditDialog
                    client={{
                      id: client.id,
                      nom: client.nom,
                      prenom: client.prenom,
                      telephone: client.telephone,
                      email: client.email,
                      adresse: client.adresse,
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <p className="mt-6 text-center text-[11px] text-muted-foreground">
        Poste réception CPS Maroua · fiches 01, 02, 03, 09 et 10.
      </p>
    </div>
  );
}
