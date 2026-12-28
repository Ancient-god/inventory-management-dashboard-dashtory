import { Prisma, PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
dotenv.config();

const url = new URL(process.env.DATABASE_URL || "postgresql://localhost/invalid");
if (!["localhost","127.0.0.1"].includes(url.hostname) || !["/dashtory","/dashtory_test"].includes(url.pathname)) {
  throw new Error("Seed is limited to the local demo/test database. No remote database changes are allowed.");
}
const prisma = new PrismaClient();
function read<T>(name: string): T[] {
  return JSON.parse(fs.readFileSync(path.join(__dirname, "seedData", name + ".json"), "utf8"));
}
async function main() {
  await prisma.$transaction([
    prisma.products.createMany({ data: read<Prisma.ProductsCreateManyInput>("products"), skipDuplicates: true }),
    prisma.sales.createMany({ data: read<Prisma.SalesCreateManyInput>("sales"), skipDuplicates: true }),
    prisma.purchases.createMany({ data: read<Prisma.PurchasesCreateManyInput>("purchases"), skipDuplicates: true }),
    prisma.salesSummary.createMany({ data: read<Prisma.SalesSummaryCreateManyInput>("salesSummary"), skipDuplicates: true }),
    prisma.purchaseSummary.createMany({ data: read<Prisma.PurchaseSummaryCreateManyInput>("purchaseSummary"), skipDuplicates: true }),
    prisma.expenses.createMany({ data: read<Prisma.ExpensesCreateManyInput>("expenses"), skipDuplicates: true }),
    prisma.expenseSummary.createMany({ data: read<Prisma.ExpenseSummaryCreateManyInput>("expenseSummary"), skipDuplicates: true }),
    prisma.expenseByCategory.createMany({ data: read<Record<string, unknown> & {amount: string | number; expenseByCategoryId: string; expenseSummaryId: string; date: string; category: string}>("expenseByCategory").map(row => ({expenseByCategoryId:row.expenseByCategoryId,expenseSummaryId:row.expenseSummaryId,date:row.date,category:row.category,amount: BigInt(row.amount)})), skipDuplicates: true }),
    prisma.users.createMany({ data: read<Prisma.UsersCreateManyInput>("users"), skipDuplicates: true }),
  ]);
  console.log("Demo records inserted; existing rows preserved.");
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
