/** Nom lisible d’un client, sans répéter le prénom lorsqu’il est déjà inclus dans le nom. */
export function nomClient(client: {
  prenom?: string | null;
  nom?: string | null;
} | null | undefined): string {
  const prenom = (client?.prenom ?? "").trim();
  const nom = (client?.nom ?? "").trim();
  if (!nom) return prenom || "Client";
  if (!prenom) return nom;
  const mots = new Set(
    nom
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean),
  );
  const prenomNormalise = prenom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (mots.has(prenomNormalise)) return nom;
  return `${prenom} ${nom}`;
}
