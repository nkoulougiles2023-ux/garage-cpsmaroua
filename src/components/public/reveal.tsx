import { cn } from "@/lib/utils";

/**
 * Conteneur de section sans animation d'apparition au défilement :
 * le contenu est visible immédiatement (lisibilité, impression, mouvement réduit).
 */
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={cn(className)}>{children}</div>;
}
