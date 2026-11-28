/**
 * Schéma technique d'atelier — profil de camion au trait, dessiné sur mesure.
 * Monde visuel : plans de service, cotes et lignes de construction.
 */
export function Blueprint() {
  return (
    <svg
      className="blueprint"
      viewBox="0 0 420 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g>
        {/* Cadre de plan et repères d'angle */}
        <rect x="10" y="10" width="400" height="280" className="dash" />
        <path d="M10 44V10h34M366 10h34v34M400 246v34h-34M44 280H10v-34" />

        {/* Ligne de sol et cotes principales */}
        <path d="M20 246H400" />
        <path className="dash" d="M20 254H400" />
        <path d="M40 232V40" className="dash" />
        <path d="M40 46H320" className="dash" />
        <path d="M40 40l8 6M40 40l8-6" />
        <path d="M320 40l-8 6M320 40l-8-6" />

        {/* Châssis */}
        <path d="M64 198H382" />
        <path d="M64 206H382" />

        {/* Cabine */}
        <path d="M64 198V128l22-26h58v96" />
        <path d="M86 102h58" />
        <path d="M80 126l20-22h44v22z" className="dash" />
        <path d="M150 108v18" className="dash" />
        {/* Porte / poignée */}
        <path d="M96 140h44M96 170h44" className="dash" />
        <path d="M136 152h6" />
        {/* Phare, pare-chocs, rétroviseur */}
        <circle cx="72" cy="168" r="7" />
        <path d="M64 198v-14h10" />
        <path d="M74 128v-16h6" />
        <path d="M64 190h-8v8h8" />

        {/* Benne */}
        <path d="M160 198V102h214v96" />
        <path d="M160 102h214" />
        {[176, 196, 216, 236, 256, 276, 296, 316, 336, 356].map((x) => (
          <path key={x} d={`M${x} 104v92`} className="dash" />
        ))}
        <path d="M160 198h214" />

        {/* Roues */}
        <circle cx="126" cy="216" r="30" />
        <circle cx="126" cy="216" r="17" className="dash" />
        <circle cx="126" cy="216" r="4" />
        <circle cx="312" cy="216" r="30" />
        <circle cx="312" cy="216" r="17" className="dash" />
        <circle cx="312" cy="216" r="4" />
        <path className="accent" d="M126 186v60M312 186v60" />

        {/* Cotes de roue / empattement */}
        <path d="M126 258v18M312 258v18" className="dash" />
        <path d="M126 268h186" className="dash" />
        <path d="M126 268l7 4M126 268l7-4M312 268l-7 4M312 268l-7-4" />

        {/* Réservoir et échappement */}
        <path d="M196 206v14h46v-14" className="dash" />
        <path d="M342 206v10h30" className="dash" />

        {/* Repères circulaires */}
        <circle cx="360" cy="80" r="26" className="dash" />
        <path d="M360 54v52M334 80h52" className="dash" />
        <circle cx="58" cy="62" r="16" className="dash" />
      </g>
    </svg>
  );
}
