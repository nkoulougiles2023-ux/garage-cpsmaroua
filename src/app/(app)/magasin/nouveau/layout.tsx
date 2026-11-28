import { requireRole } from "@/lib/auth-utils";

/** Garde serveur : la page « nouvelle pièce » est un composant client, protégée ici. */
export default async function NouvellePieceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole(["ADMIN", "MAGASINIER"]);
  return <>{children}</>;
}
