import { redirect } from "next/navigation";

/**
 * L’ancien parcours de réception créait un OR sans fiche 01.
 * Le parcours officiel est la fiche d’enregistrement (/dossiers/nouveau),
 * qui génère la fiche 01, l’OR et applique l’autocomplétion client / véhicule.
 */
export default function NouvelleReceptionPage() {
  redirect("/dossiers/nouveau");
}
