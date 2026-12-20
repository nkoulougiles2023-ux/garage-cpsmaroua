import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { requireRole } from "@/lib/auth-utils";
import { getPosteControle } from "@/lib/queries/postes";
import { PosteHero } from "@/components/postes/poste-hero";
import { FicheLigne } from "@/components/postes/fiche-registre";
import { SignPicklistButton } from "@/components/controleur/sign-picklist-button";
import { ValidateStockEntryButtons } from "@/components/controleur/validate-stock-entry";
import { nomClient } from "@/lib/utils/nom-client";

export const dynamic = "force-dynamic";

function nomComplet(client: { prenom?: string | null; nom?: string | null } | null | undefined) {
  return nomClient(client);
}

function fcfa(montant: number) {
  return `${Math.round(montant).toLocaleString("fr-FR")} FCFA`;
}

export default async function ControleurPage() {
  await requireRole(["ADMIN", "CONTROLEUR"]);
  const stats = await getPosteControle();

  const dateJour = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Douala",
  }).format(new Date());

  const totalAEmettre =
    stats.devisAExaminer.length +
    stats.bonsAEnregistrer.length +
    stats.proformasAValider.length +
    stats.facturesAEmettre.length +
    stats.bordereauxAEnregistrer.length +
    stats.cloturesAEmettre.length;
  const fichesEnAttente = totalAEmettre + stats.attestations.length;

  const priorites: { numero: string; titre: string; sousTitre: string; href: string }[] = [];
  if (stats.devisAExaminer.length > 0) {
    const d = stats.devisAExaminer[0];
    priorites.push({
      numero: "04",
      titre: `${stats.devisAExaminer.length} devis à établir`,
      sousTitre: `${d.numeroOR} — ${d.vehicle.matricule}, ${nomComplet(d.vehicle.client)}.`,
      href: `/dossiers/${d.id}?onglet=devis`,
    });
  }
  if (stats.bonsAEnregistrer.length > 0) {
    const d = stats.bonsAEnregistrer[0];
    priorites.push({
      numero: "05",
      titre: `${stats.bonsAEnregistrer.length} bon${stats.bonsAEnregistrer.length > 1 ? "s" : ""} de commande à produire`,
      sousTitre: `${d.numeroOR} — ${d.vehicle.matricule}, ${nomComplet(d.vehicle.client)}.`,
      href: `/dossiers/${d.id}?onglet=bc`,
    });
  }
  if (stats.proformasAValider.length > 0) {
    const f = stats.proformasAValider[0];
    priorites.push({
      numero: "06",
      titre: `${stats.proformasAValider.length} proforma${stats.proformasAValider.length > 1 ? "s" : ""} à valider`,
      sousTitre: `${f.numeroFacture} — ${nomComplet(f.client)} · ${fcfa(f.montantTotal)}.`,
      href: `/dossiers/${f.ordreReparationId}?onglet=proforma`,
    });
  }
  if (stats.facturesAEmettre.length > 0) {
    const d = stats.facturesAEmettre[0];
    priorites.push({
      numero: "07",
      titre: `${stats.facturesAEmettre.length} facture${stats.facturesAEmettre.length > 1 ? "s" : ""} finale${stats.facturesAEmettre.length > 1 ? "s" : ""} à établir`,
      sousTitre: `${d.numeroOR} — ${d.vehicle.matricule}.`,
      href: `/dossiers/${d.id}?onglet=travaux`,
    });
  }
  if (stats.bordereauxAEnregistrer.length > 0) {
    const d = stats.bordereauxAEnregistrer[0];
    priorites.push({
      numero: "08",
      titre: `${stats.bordereauxAEnregistrer.length} bordereau${stats.bordereauxAEnregistrer.length > 1 ? "x" : ""} de livraison à établir`,
      sousTitre: `${d.numeroOR} — ${d.vehicle.matricule}.`,
      href: `/dossiers/${d.id}?onglet=livraison`,
    });
  }
  if (stats.cloturesAEmettre.length > 0) {
    const d = stats.cloturesAEmettre[0];
    priorites.push({
      numero: "11",
      titre: `${stats.cloturesAEmettre.length} clôture${stats.cloturesAEmettre.length > 1 ? "s" : ""} à établir`,
      sousTitre: `${d.numeroOR} — facture émise, fiche de clôture absente.`,
      href: `/ordres/${d.id}`,
    });
  }
  if (stats.attestations.length > 0) {
    const f = stats.attestations[0];
    priorites.push({
      numero: "13",
      titre: `${stats.attestations.length} attestation${stats.attestations.length > 1 ? "s" : ""} de services faits disponible${stats.attestations.length > 1 ? "s" : ""}`,
      sousTitre: `${f.numeroFacture} — ${nomComplet(f.client)}.`,
      href: "/factures",
    });
  }

  const premierDevis = stats.devisAExaminer[0];
  const premierBon = stats.bonsAEnregistrer[0];
  const premierBl = stats.bordereauxAEnregistrer[0];
  const premiereCloture = stats.cloturesAEmettre[0];

  return (
    <div className="space-y-0 pb-16">
      <PosteHero
        eyebrow="Poste contrôle · fiches 04 · 05 · 06 · 07 · 08 · 11 · 12 · 13"
        title="Poste contrôle."
        subtitle="Du devis à l'attestation : le commercial, la facturation, la livraison et la clôture du dossier — vos huit fiches."
        dateLabel={`${dateJour.charAt(0).toUpperCase()}${dateJour.slice(1)}`}
        stats={[
          { label: "Dossiers actifs", value: stats.ordresActifs.length },
          { label: "Fiches en attente", value: fichesEnAttente },
          { label: "Factures à encaisser", value: stats.facturesImpayees.length },
          { label: "Devis établis", value: stats.devisTotal },
        ]}
        actions={[
          { label: "Ouvrir les dossiers", href: "/dossiers", primary: true },
          { label: "Factures", href: "/factures" },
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
              Les fiches en attente, classées dans l&apos;ordre du dossier. Chaque ligne ouvre l&apos;étape concernée.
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
              Aucune fiche en attente — vos huit fiches sont à jour. Les fiches disponibles restent accessibles ci-dessous.
            </span>
          </div>
        ) : (
          <div className="priorite-grid">
            {priorites.map((p) => (
              <Link key={`${p.numero}-${p.titre}`} href={p.href} className="priorite-item">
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
              Le dossier commercial et de sortie, dans l&apos;ordre : 04, 05, 06, 07, 08, 11, 12, 13. Chaque ligne ouvre la fiche ou son PDF.
            </p>
          </div>
          <Link href="/dossiers" className="poste-link">
            Tous les dossiers
          </Link>
        </div>

        <div className="poste-panel poste-panel--table">
          <FicheLigne
            numero="04"
            titre="Devis client"
            description="Prestations, pièces, main-d'œuvre, remise, TVA et conditions. Le devis accepté ouvre le bon de commande."
            stats={[
              { value: stats.devisTotal, label: "devis établis" },
              { value: stats.devisAExaminer.length, label: "à établir", ton: stats.devisAExaminer.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.devisAExaminer.length > 0}
            recents={stats.devisRecents.slice(0, 2).map((d) => ({
              libelle: d.numero,
              meta: `${d.ordreReparation.numeroOR} · ${d.ordreReparation.vehicle.matricule} · ${nomComplet(d.ordreReparation.vehicle.client)}`,
              href: `/dossiers/${d.ordreReparation.id}?onglet=devis`,
              pdf: `/api/pdf/processus/devis/${d.id}`,
            }))}
            actions={[
              premierDevis
                ? { label: "Ouvrir le devis", href: `/dossiers/${premierDevis.id}?onglet=devis`, primaire: true }
                : { label: "Ouvrir les dossiers", href: "/dossiers", primaire: true },
            ]}
          />

          <FicheLigne
            numero="05"
            titre="Bon de commande client"
            description="Produit par le contrôleur ou reçu du client : le périmètre des travaux et pièces validé par le client, qui autorise la suite. Un devis validé est créé ou mis à jour à partir de ses lignes."
            stats={[
              { value: stats.bonsTotal, label: "bons de commande" },
              { value: stats.bonsAEnregistrer.length, label: "à produire", ton: stats.bonsAEnregistrer.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.bonsAEnregistrer.length > 0}
            recents={stats.bonsRecents.slice(0, 2).map((b) => ({
              libelle: b.numero,
              meta: `${b.ordreReparation?.numeroOR ?? "—"} · ${nomComplet(b.client)} · ${fcfa(b.montantTTC ?? b.montant ?? 0)}`,
              href: b.ordreReparation ? `/dossiers/${b.ordreReparation.id}?onglet=bc` : undefined,
              pdf: `/api/pdf/processus/bon-commande/${b.id}`,
            }))}
            actions={[
              premierBon
                ? { label: "Produire le BC", href: `/dossiers/${premierBon.id}?onglet=bc`, primaire: true }
                : { label: "Ouvrir les dossiers", href: "/dossiers", primaire: true },
            ]}
          />

          <FicheLigne
            numero="06"
            titre="Facture proforma"
            description="Proforma officielle générée depuis le devis accepté et le bon de commande. Sa validation autorise le démarrage des travaux."
            stats={[
              { value: stats.proformasTotal, label: "proformas" },
              { value: stats.proformasAValider.length, label: "à valider", ton: stats.proformasAValider.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.proformasAValider.length > 0}
            recents={stats.proformasRecentes.slice(0, 2).map((f) => ({
              libelle: f.proformaNumero ?? f.numeroFacture,
              meta: `${f.ordreReparation.numeroOR} · ${nomComplet(f.client)} · ${fcfa(f.montantTotal)}`,
              href: `/dossiers/${f.ordreReparation.id}?onglet=proforma`,
              pdf: `/api/pdf/processus/proforma/${f.id}`,
            }))}
            actions={[
              stats.proformasAValider.length > 0
                ? {
                    label: "Valider les proformas",
                    href: `/dossiers/${stats.proformasAValider[0].ordreReparationId}?onglet=proforma`,
                    primaire: true,
                  }
                : { label: "Voir les factures", href: "/factures", primaire: true },
            ]}
          />

          <FicheLigne
            numero="07"
            titre="Facture du processus"
            description="Facture finale établie après les travaux et le picklist validé. Elle porte le détail des pièces, la main-d'œuvre et le règlement."
            stats={[
              { value: stats.facturesProcessus.length, label: "factures finales" },
              { value: stats.facturesAEmettre.length, label: "à établir", ton: stats.facturesAEmettre.length > 0 ? "attention" : "ok" },
              { value: stats.facturesImpayees.length, label: "à encaisser", ton: stats.facturesImpayees.length > 0 ? "attention" : "ok" },
              { value: fcfa(stats.montantImpaye), label: "reste dû", ton: stats.montantImpaye > 0 ? "attention" : "ok" },
            ]}
            attention={stats.facturesAEmettre.length > 0 || stats.facturesImpayees.length > 0}
            recents={stats.facturesProcessus.slice(0, 2).map((f) => ({
              libelle: f.numeroFacture,
              meta: `${f.ordreReparation.numeroOR} · ${nomComplet(f.client)} · ${fcfa(f.montantTotal)}${f.montantRestant > 0 ? ` · reste ${fcfa(f.montantRestant)}` : " · payée"}`,
              href: `/dossiers/${f.ordreReparation.id}?onglet=travaux`,
              pdf: `/api/pdf/processus/facture/${f.id}`,
            }))}
            actions={[
              { label: "Voir les factures", href: "/factures", primaire: true },
              ...(stats.facturesImpayees.length > 0
                ? [{ label: "Recouvrement", href: "/creances" }]
                : [{ label: "Dossiers", href: "/dossiers" }]),
            ]}
          />

          <FicheLigne
            numero="08"
            titre="Bordereau de livraison"
            description="Remise du véhicule au client : pièces, observation, livreur, signatures apposées manuellement sur l'exemplaire imprimé."
            stats={[
              { value: stats.bordereauxTotal, label: "BL établis" },
              { value: stats.bordereauxAEnregistrer.length, label: "à établir", ton: stats.bordereauxAEnregistrer.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.bordereauxAEnregistrer.length > 0}
            recents={stats.bordereauxRecents.slice(0, 2).map((b) => ({
              libelle: b.numero,
              meta: `${b.ordreReparation.numeroOR} · ${b.ordreReparation.vehicle.matricule} · ${nomComplet(b.ordreReparation.vehicle.client)}`,
              href: `/dossiers/${b.ordreReparation.id}?onglet=livraison`,
              pdf: `/api/pdf/processus/bordereau-livraison/${b.id}`,
            }))}
            actions={[
              premierBl
                ? { label: "Établir le bordereau", href: `/dossiers/${premierBl.id}?onglet=livraison`, primaire: true }
                : { label: "Ouvrir les dossiers", href: "/dossiers", primaire: true },
            ]}
          />

          <FicheLigne
            numero="11"
            titre="Fiche de clôture"
            description="Clôture de l'ordre de réparation : interventions, pièces, synthèse et validation. La fiche est créée depuis la vue atelier de l'OR."
            stats={[
              { value: stats.cloturesTotal, label: "clôtures" },
              { value: stats.cloturesAEmettre.length, label: "à établir", ton: stats.cloturesAEmettre.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.cloturesAEmettre.length > 0}
            recents={stats.cloturesRecentes.slice(0, 2).map((c) => ({
              libelle: c.numeroCloture,
              meta: `${c.ordreReparation.numeroOR} · ${c.ordreReparation.vehicle.matricule} · ${nomComplet(c.ordreReparation.vehicle.client)}`,
              href: `/ordres/${c.ordreReparation.id}`,
              pdf: `/api/pdf/cloture/${c.id}`,
            }))}
            actions={[
              premiereCloture
                ? { label: "Ouvrir l'OR à clôturer", href: `/ordres/${premiereCloture.id}`, primaire: true }
                : { label: "Voir les OR", href: "/ordres", primaire: true },
            ]}
          />

          <FicheLigne
            numero="12"
            titre="Facture historique"
            description="Registre des factures émises avec leur modèle historique : détail des lignes, forfait main-d'œuvre, règlement et reste dû."
            stats={[
              { value: stats.factures.length, label: "factures au registre" },
              { value: stats.facturesImpayees.length, label: "impayées", ton: stats.facturesImpayees.length > 0 ? "attention" : "ok" },
            ]}
            attention={stats.facturesImpayees.length > 0}
            recents={stats.factures.slice(0, 2).map((f) => ({
              libelle: f.numeroFacture,
              meta: `${f.ordreReparation.numeroOR} · ${nomComplet(f.client)} · ${fcfa(f.montantTotal)}`,
              href: "/factures",
              pdf: `/api/pdf/facture/${f.id}`,
            }))}
            actions={[{ label: "Registre des factures", href: "/factures", primaire: true }]}
          />

          <FicheLigne
            numero="13"
            titre="Attestation de services faits"
            description="Attestation destinée aux clients qui l'exigent (sociétés, entreprises). Elle est disponible depuis la facture dès son émission."
            stats={[
              { value: stats.attestations.length, label: "attestations disponibles" },
              { value: stats.attestations.length > 0 ? "prête" : "—", label: "à remettre", ton: stats.attestations.length > 0 ? "attention" : "neutre" },
            ]}
            attention={stats.attestations.length > 0}
            recents={stats.attestations.slice(0, 2).map((f) => ({
              libelle: f.numeroFacture,
              meta: `${nomComplet(f.client)} · ${fcfa(f.montantTotal)}`,
              href: "/factures",
              pdf: `/api/pdf/attestation/${f.id}`,
            }))}
            actions={[{ label: "Voir les factures", href: "/factures", primaire: true }]}
          />
        </div>
      </section>

      {/* Contrôles atelier hors fiches (visibles uniquement s'il y a quelque chose à valider) */}
      {(stats.picklistsASigner.length > 0 || stats.entreesStock.length > 0) && (
        <section className="poste-section" aria-labelledby="titre-controles-atelier">
          <div className="poste-section__head">
            <div>
              <h2 id="titre-controles-atelier" className="poste-section__title">
                Contrôles atelier en attente
              </h2>
              <p className="poste-section__note">
                Validations opérationnelles hors fiches : signature des picklists et entrées de stock.
              </p>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {stats.entreesStock.length > 0 && (
              <div className="poste-panel">
                <div className="poste-panel__head">
                  <div>
                    <p className="poste-panel__title">Entrées de stock à valider ({stats.entreesStock.length})</p>
                    <p className="poste-panel__sub">Vérifiez la pièce, la quantité et le motif avant validation.</p>
                  </div>
                </div>
                <div>
                  {stats.entreesStock.map((entry) => (
                    <div key={entry.id} className="client-row">
                      <div>
                        <p className="client-row__name">{entry.piece.designation}</p>
                        <p className="client-row__meta">
                          Code {entry.piece.codeBarre} · quantité {entry.quantite} · par {entry.effectuePar.prenom} {entry.effectuePar.nom}
                        </p>
                      </div>
                      <ValidateStockEntryButtons mouvementId={entry.id} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {stats.picklistsASigner.length > 0 && (
              <div className="poste-panel">
                <div className="poste-panel__head">
                  <div>
                    <p className="poste-panel__title">Picklists à signer ({stats.picklistsASigner.length})</p>
                    <p className="poste-panel__sub">Après approbation admin, signez pour autoriser la remise des pièces.</p>
                  </div>
                </div>
                <div>
                  {stats.picklistsASigner.map((pl) => (
                    <div key={pl.id} className="client-row">
                      <div>
                        <p className="client-row__name">{pl.numeroPicklist}</p>
                        <p className="client-row__meta">
                          OR {pl.ordreReparation.numeroOR} · {pl.mecanicienNom} · {pl.items.length} pièce(s) · {fcfa(pl.montantTotal)}
                        </p>
                      </div>
                      <SignPicklistButton picklistId={pl.id} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <p className="mt-6 text-center text-[11px] text-muted-foreground">
        Poste contrôle CPS Maroua · fiches 04, 05, 06, 07, 08, 11, 12 et 13.
      </p>
    </div>
  );
}
