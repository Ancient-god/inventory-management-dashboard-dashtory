import { PrismaClient } from "@prisma/client";
import "dotenv/config";
import { assertLocalSeedAllowed, seedDemoData } from "./seedFixtures";

async function main() {
  // Check the target before constructing the database client.
  assertLocalSeedAllowed(process.env);
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction(seedDemoData);
    console.log("Demo fixtures added. Existing records were preserved.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  // Avoid printing connection strings or errors that may contain credentials.
  console.error(error instanceof Error && error.message.startsWith("Seed refused:")
    ? error.message
    : "Demo seed failed. No partial fixture changes were committed.");
  process.exitCode = 1;
});
