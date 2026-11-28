import { ArrowUpRight } from "lucide-react";
import { GARAGE, SERVICES_ATELIER } from "@/lib/boutique/config";
import { fcfaNombre } from "@/lib/boutique/format";

export function ServiceRegister() {
  return (
    <div style={{ marginTop: "0.5rem" }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {SERVICES_ATELIER.map((service) => (
          <li key={service.slug}>
            <div className="service-row">
              <span className="service-code num">{service.code}</span>
              <span className="service-name">{service.nom}</span>
              <span className="service-desc">{service.description}</span>
              <span className="service-tags">
                {service.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </span>
              <ArrowUpRight
                className="arrow"
                size={22}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>
          </li>
        ))}
      </ul>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "0.8rem 2rem",
          paddingTop: "1.1rem",
        }}
      >
        <p className="label-sm muted" style={{ letterSpacing: "0.05em", textTransform: "none", maxWidth: "46ch" }}>
          Chaque prestation commence par un ordre de réparation signé et se termine par une
          facture détaillée. Main-d&apos;œuvre atelier :{" "}
          <b style={{ color: "var(--ink)" }}>{fcfaNombre(GARAGE.tauxHoraire)} FCFA / heure</b>.
        </p>
        <a href="#devis" className="btn btn-outline btn-sm">
          Demander un devis
        </a>
      </div>
    </div>
  );
}
