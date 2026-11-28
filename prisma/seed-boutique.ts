import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

/**
 * Catalogue de départ de la boutique publique.
 * Les prix sont en FCFA entiers ; ils peuvent être ajustés dans le magasin.
 */
const PIECES = [
  // Filtration
  { codeBarre: "CPS-0001", designation: "Filtre à huile moteur Toyota — Hilux / Land Cruiser", categorie: "Filtration", prixUnitaire: 3500, quantiteEnStock: 24, seuilAlerte: 6, emplacement: "MAG-A1", description: "Filtre à huile haute filtration pour moteurs diesel Toyota." },
  { codeBarre: "CPS-0002", designation: "Filtre à air Toyota Hilux 2.4 D-4D", categorie: "Filtration", prixUnitaire: 6000, quantiteEnStock: 18, seuilAlerte: 5, emplacement: "MAG-A1", description: "Élément filtrant à air pour Hilux 2016 et suivants." },
  { codeBarre: "CPS-0003", designation: "Filtre à gasoil — moteur diesel utilitaire", categorie: "Filtration", prixUnitaire: 7500, quantiteEnStock: 20, seuilAlerte: 5, emplacement: "MAG-A2", description: "Filtre séparateur d'eau et de particules." },
  { codeBarre: "CPS-0004", designation: "Filtre d'habitacle — anti-poussière Sahel", categorie: "Filtration", prixUnitaire: 4500, quantiteEnStock: 15, seuilAlerte: 4, emplacement: "MAG-A2", description: "Filtre climatisé renforcé pour environnements poussiéreux." },

  // Freinage
  { codeBarre: "CPS-0014", designation: "Plaquettes de frein avant — Toyota Hilux", categorie: "Freinage", prixUnitaire: 18500, quantiteEnStock: 12, seuilAlerte: 4, emplacement: "MAG-B1", description: "Jeu de plaquettes avant pour usage utilitaire." },
  { codeBarre: "CPS-0015", designation: "Plaquettes de frein arrière — camion", categorie: "Freinage", prixUnitaire: 26500, quantiteEnStock: 9, seuilAlerte: 3, emplacement: "MAG-B1", description: "Jeu de plaquettes arrière poids lourd." },
  { codeBarre: "CPS-0016", designation: "Disque de frein ventilé — utilitaire", categorie: "Freinage", prixUnitaire: 32000, quantiteEnStock: 7, seuilAlerte: 3, emplacement: "MAG-B2", description: "Disque ventilé, essieu avant." },
  { codeBarre: "CPS-0017", designation: "Liquide de frein DOT 4 — 1 L", categorie: "Freinage", prixUnitaire: 4500, quantiteEnStock: 26, seuilAlerte: 8, emplacement: "MAG-B3", description: "Liquide de frein synthétique haute température." },

  // Suspension
  { codeBarre: "CPS-0031", designation: "Amortisseur avant à gaz — utilitaire", categorie: "Suspension", prixUnitaire: 45000, quantiteEnStock: 8, seuilAlerte: 3, emplacement: "MAG-C1", description: "Amortisseur renforcé pour pistes et charges lourdes." },
  { codeBarre: "CPS-0032", designation: "Ressort à lames — camion 3 T", categorie: "Suspension", prixUnitaire: 85000, quantiteEnStock: 4, seuilAlerte: 2, emplacement: "MAG-C2", description: "Lame de ressort arrière, essieu simple." },
  { codeBarre: "CPS-0033", designation: "Roulement de roue avant — Toyota", categorie: "Suspension", prixUnitaire: 22000, quantiteEnStock: 10, seuilAlerte: 3, emplacement: "MAG-C1", description: "Roulement conique avant, montage atelier possible." },
  { codeBarre: "CPS-0034", designation: "Rotule de direction — utilitaire", categorie: "Suspension", prixUnitaire: 15000, quantiteEnStock: 12, seuilAlerte: 4, emplacement: "MAG-C3", description: "Rotule de direction renforcée." },

  // Moteur
  { codeBarre: "CPS-0074", designation: "Kit de distribution — courroie + galets", categorie: "Moteur", prixUnitaire: 28000, quantiteEnStock: 5, seuilAlerte: 2, emplacement: "MAG-D1", description: "Kit complet courroie, galets tendeur et enrouleur." },
  { codeBarre: "CPS-0075", designation: "Pompe à eau — Toyota diesel", categorie: "Moteur", prixUnitaire: 35000, quantiteEnStock: 6, seuilAlerte: 2, emplacement: "MAG-D2", description: "Pompe à eau avec joint, montage atelier recommandé." },
  { codeBarre: "CPS-0076", designation: "Bougie de préchauffage — moteur diesel", categorie: "Moteur", prixUnitaire: 9000, quantiteEnStock: 20, seuilAlerte: 6, emplacement: "MAG-D2", description: "Bougie de préchauffage 11 V." },
  { codeBarre: "CPS-0077", designation: "Radiateur de refroidissement — camion", categorie: "Moteur", prixUnitaire: 85000, quantiteEnStock: 3, seuilAlerte: 2, emplacement: "MAG-D3", description: "Radiateur eau renforcé pour utilisations intensives." },
  { codeBarre: "CPS-0078", designation: "Joint de culasse — moteur diesel", categorie: "Moteur", prixUnitaire: 24000, quantiteEnStock: 5, seuilAlerte: 2, emplacement: "MAG-D1", description: "Joint de culasse multicouche." },

  // Électricité
  { codeBarre: "CPS-0042", designation: "Batterie 12 V 100 Ah — poids lourd", categorie: "Électricité", prixUnitaire: 85000, quantiteEnStock: 6, seuilAlerte: 2, emplacement: "MAG-E1", description: "Batterie de démarrage renforcée, garantie atelier." },
  { codeBarre: "CPS-0043", designation: "Batterie 12 V 80 Ah — tourisme", categorie: "Électricité", prixUnitaire: 65000, quantiteEnStock: 8, seuilAlerte: 3, emplacement: "MAG-E1", description: "Batterie sans entretien." },
  { codeBarre: "CPS-0044", designation: "Alternateur 14 V — utilitaire", categorie: "Électricité", prixUnitaire: 95000, quantiteEnStock: 4, seuilAlerte: 2, emplacement: "MAG-E2", description: "Alternateur reconditionné, testé à l'atelier." },
  { codeBarre: "CPS-0045", designation: "Démarreur 12 V — Toyota Hilux", categorie: "Électricité", prixUnitaire: 78000, quantiteEnStock: 3, seuilAlerte: 2, emplacement: "MAG-E2", description: "Démarreur neuf, échange standard possible." },
  { codeBarre: "CPS-0046", designation: "Phares LED additionnels — barre alu", categorie: "Électricité", prixUnitaire: 32000, quantiteEnStock: 10, seuilAlerte: 3, emplacement: "MAG-E3", description: "Barre LED longue portée pour pistes de nuit." },

  // Transmission
  { codeBarre: "CPS-0092", designation: "Kit d'embrayage — Isuzu D-Max", categorie: "Transmission", prixUnitaire: 120000, quantiteEnStock: 3, seuilAlerte: 2, emplacement: "MAG-F1", description: "Disque, mécanisme et butée d'embrayage." },
  { codeBarre: "CPS-0093", designation: "Courroie trapézoïdale — renforcée", categorie: "Transmission", prixUnitaire: 8500, quantiteEnStock: 25, seuilAlerte: 8, emplacement: "MAG-F2", description: "Courroie d'accessoires résistante à la chaleur." },
  { codeBarre: "CPS-0094", designation: "Cardan de transmission — camion", categorie: "Transmission", prixUnitaire: 55000, quantiteEnStock: 4, seuilAlerte: 2, emplacement: "MAG-F2", description: "Arbre de transmission avec croisillons." },
  { codeBarre: "CPS-0095", designation: "Câble d'embrayage — utilitaire", categorie: "Transmission", prixUnitaire: 12000, quantiteEnStock: 14, seuilAlerte: 4, emplacement: "MAG-F3", description: "Câble d'embrayage avec réglage." },

  // Pneumatique
  { codeBarre: "CPS-0056", designation: "Pneu 185/65 R15 — tourisme", categorie: "Pneumatique", prixUnitaire: 42000, quantiteEnStock: 16, seuilAlerte: 4, emplacement: "PNEU-1", description: "Pneu renforcé, montage et équilibrage à l'atelier." },
  { codeBarre: "CPS-0057", designation: "Pneu 11R22.5 — poids lourd", categorie: "Pneumatique", prixUnitaire: 165000, quantiteEnStock: 4, seuilAlerte: 2, emplacement: "PNEU-2", description: "Pneu radial pour essieu moteur de camion." },
  { codeBarre: "CPS-0058", designation: "Pneu 4x4 265/70 R16 — tous terrains", categorie: "Pneumatique", prixUnitaire: 78000, quantiteEnStock: 6, seuilAlerte: 2, emplacement: "PNEU-1", description: "Pneu tous terrains pour pistes sablonneuses." },

  // Lubrifiants
  { codeBarre: "CPS-0063", designation: "Huile moteur 15W40 — bidon 5 L", categorie: "Lubrifiants", prixUnitaire: 22000, quantiteEnStock: 30, seuilAlerte: 10, emplacement: "MAG-G1", description: "Huile diesel haute protection pour climats chauds." },
  { codeBarre: "CPS-0064", designation: "Graisse multi-usage au lithium — 1 kg", categorie: "Lubrifiants", prixUnitaire: 6500, quantiteEnStock: 22, seuilAlerte: 6, emplacement: "MAG-G1", description: "Graisse pour roulements et articulations." },
  { codeBarre: "CPS-0065", designation: "Liquide de refroidissement — bidon 5 L", categorie: "Lubrifiants", prixUnitaire: 12000, quantiteEnStock: 12, seuilAlerte: 4, emplacement: "MAG-G2", description: "Antigel prêt à l'emploi pour circuits de refroidissement." },
  { codeBarre: "CPS-0066", designation: "Huile de transmission 80W90 — 5 L", categorie: "Lubrifiants", prixUnitaire: 26000, quantiteEnStock: 10, seuilAlerte: 3, emplacement: "MAG-G1", description: "Huile pour boîtes de vitesses et ponts." },

  // Carrosserie
  { codeBarre: "CPS-0088", designation: "Phare avant droit — Toyota Hilux", categorie: "Carrosserie", prixUnitaire: 65000, quantiteEnStock: 4, seuilAlerte: 2, emplacement: "MAG-H1", description: "Optique avant droit, montage atelier possible." },
  { codeBarre: "CPS-0089", designation: "Rétroviseur extérieur — utilitaire", categorie: "Carrosserie", prixUnitaire: 25000, quantiteEnStock: 8, seuilAlerte: 3, emplacement: "MAG-H1", description: "Rétroviseur complet avec bras." },
  { codeBarre: "CPS-0090", designation: "Pare-chocs avant — camion léger", categorie: "Carrosserie", prixUnitaire: 90000, quantiteEnStock: 3, seuilAlerte: 2, emplacement: "MAG-H2", description: "Pare-chocs renforcé, finition à peindre." },
  { codeBarre: "CPS-0091", designation: "Balai d'essuie-glace — jeux avant", categorie: "Carrosserie", prixUnitaire: 6000, quantiteEnStock: 24, seuilAlerte: 6, emplacement: "MAG-H3", description: "Paire de balais adaptés à la poussière du Sahel." },
];

async function main() {
  let crees = 0;
  let misAJour = 0;

  for (const piece of PIECES) {
    const existante = await prisma.piece.findUnique({
      where: { codeBarre: piece.codeBarre },
      select: { id: true },
    });

    await prisma.piece.upsert({
      where: { codeBarre: piece.codeBarre },
      update: {
        designation: piece.designation,
        categorie: piece.categorie,
        prixUnitaire: piece.prixUnitaire,
        seuilAlerte: piece.seuilAlerte,
        emplacement: piece.emplacement,
        description: piece.description,
        enVenteEnLigne: true,
      },
      create: {
        ...piece,
        enVenteEnLigne: true,
      },
    });

    if (existante) misAJour += 1;
    else crees += 1;
  }

  console.log(
    `Catalogue boutique : ${crees} pièce(s) créée(s), ${misAJour} pièce(s) mise(s) à jour.`
  );
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
