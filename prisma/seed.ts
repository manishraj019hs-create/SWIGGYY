import { prisma } from "../src/lib/prisma";
import { seedCampusDropDatabase } from "../src/lib/domain/seed-service";

async function main() {
  console.log("Seeding CampusDrop (BIT Mesra, Deoghar) SQLite database...");
  await seedCampusDropDatabase({ reset: true });
  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
