import type { Prisma } from "@prisma/client";
import products from "./seedData/products.json";
import purchases from "./seedData/purchases.json";
import sales from "./seedData/sales.json";
import salesSummary from "./seedData/salesSummary.json";
import purchaseSummary from "./seedData/purchaseSummary.json";
import expenses from "./seedData/expenses.json";
import expenseSummary from "./seedData/expenseSummary.json";
import expenseByCategory from "./seedData/expenseByCategory.json";
import users from "./seedData/users.json";

export function assertLocalSeedAllowed(env: NodeJS.ProcessEnv): void {
  const refuse = (reason: string): never => {
    throw new Error(`Seed refused: ${reason}`);
  };
  if (env.NODE_ENV === "production" || env.DASHTORY_ALLOW_DEMO_SEED !== "1") {
    refuse("use an isolated local development database and set DASHTORY_ALLOW_DEMO_SEED=1.");
  }

  let target: URL;
  try {
    target = new URL(env.DATABASE_URL ?? "");
  } catch {
    return refuse("DATABASE_URL must identify a local PostgreSQL database.");
  }
  // Avoid accidentally mutating a configured cloud deployment. A local tunnel
  // could still point elsewhere, so the explicit opt-in remains necessary.
  if (!["postgresql:", "postgres:"].includes(target.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) ||
      target.pathname.length <= 1 || target.searchParams.has("host")) {
    refuse("DATABASE_URL must identify a local PostgreSQL database.");
  }
}

type SeedTransaction = Pick<Prisma.TransactionClient,
  "products" | "sales" | "salesSummary" | "purchases" | "purchaseSummary" |
  "expenses" | "expenseSummary" | "expenseByCategory" | "users">;

// This callback runs in one Prisma transaction. Insert parents before children,
// skip existing IDs, and never delete or modify existing inventory records.
export async function seedDemoData(tx: SeedTransaction): Promise<void> {
  await tx.products.createMany({ data: products, skipDuplicates: true });
  await tx.sales.createMany({ data: sales, skipDuplicates: true });
  await tx.salesSummary.createMany({ data: salesSummary, skipDuplicates: true });
  await tx.purchases.createMany({ data: purchases, skipDuplicates: true });
  await tx.purchaseSummary.createMany({ data: purchaseSummary, skipDuplicates: true });
  await tx.expenses.createMany({ data: expenses, skipDuplicates: true });
  await tx.expenseSummary.createMany({ data: expenseSummary, skipDuplicates: true });
  await tx.expenseByCategory.createMany({ data: expenseByCategory, skipDuplicates: true });
  await tx.users.createMany({ data: users, skipDuplicates: true });
}
