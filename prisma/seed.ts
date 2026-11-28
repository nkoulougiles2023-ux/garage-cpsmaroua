import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

/**
 * Comptes de départ.
 * - Personnel de l'atelier : mot de passe communiqué au gérant, à changer dès la
 *   première connexion (Mon compte → Mot de passe).
 * - Un compte client de démonstration est créé pour tester le portail.
 */
const MOT_DE_PASSE_PERSONNEL = "admin123";
const MOT_DE_PASSE_CLIENT = "client123";

const PERSONNEL = [
  { email: "admin@cpsmaroua.cm", nom: "Admin", prenom: "CPS", telephone: "+237600000000", role: Role.ADMIN },
  { email: "controleur@cpsmaroua.cm", nom: "Contrôleur", prenom: "Chef", telephone: "+237600000001", role: Role.CONTROLEUR },
  { email: "reception@cpsmaroua.cm", nom: "Réception", prenom: "Agent", telephone: "+237600000002", role: Role.RECEPTIONNISTE },
  { email: "magasin@cpsmaroua.cm", nom: "Magasinier", prenom: "Agent", telephone: "+237600000003", role: Role.MAGASINIER },
];

async function main() {
  const hashPersonnel = await bcrypt.hash(MOT_DE_PASSE_PERSONNEL, 12);

  for (const membre of PERSONNEL) {
    await prisma.user.upsert({
      where: { email: membre.email },
      update: {},
      create: {
        nom: membre.nom,
        prenom: membre.prenom,
        email: membre.email,
        password: hashPersonnel,
        telephone: membre.telephone,
        role: membre.role,
      },
    });
  }

  // Compte client de démonstration (portail client)
  const hashClient = await bcrypt.hash(MOT_DE_PASSE_CLIENT, 12);
  const utilisateurClient = await prisma.user.upsert({
    where: { email: "client@cpsmaroua.cm" },
    update: {},
    create: {
      nom: "Démo",
      prenom: "Client",
      email: "client@cpsmaroua.cm",
      password: hashClient,
      telephone: "+237600000004",
      role: Role.CLIENT,
    },
  });

  await prisma.client.upsert({
    where: { telephone: "+237600000004" },
    update: { userId: utilisateurClient.id },
    create: {
      nom: "Démo",
      prenom: "Client",
      telephone: "+237600000004",
      email: "client@cpsmaroua.cm",
      adresse: "Maroua",
      userId: utilisateurClient.id,
    },
  });

  console.log("Seed terminé :");
  console.log(`  - ${PERSONNEL.length} comptes personnel (mot de passe : ${MOT_DE_PASSE_PERSONNEL})`);
  console.log(`  - 1 compte client démo client@cpsmaroua.cm (mot de passe : ${MOT_DE_PASSE_CLIENT})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
