import { MARQUES_PRISES_EN_CHARGE } from "@/lib/boutique/config";

export function BrandsStrip() {
  const liste = [...MARQUES_PRISES_EN_CHARGE];
  return (
    <div className="brands-strip" aria-label="Marques prises en charge à l'atelier">
      <div className="brands-track">
        {[...liste, ...liste].map((marque, index) => (
          <span
            key={`${marque}-${index}`}
            className="brand-item"
            aria-hidden={index >= liste.length ? true : undefined}
          >
            {marque}
          </span>
        ))}
      </div>
    </div>
  );
}
