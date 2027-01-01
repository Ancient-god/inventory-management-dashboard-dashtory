import assert from "node:assert/strict";
import test from "node:test";
import { Prisma } from "@prisma/client";
import { loadDashboardMetrics } from "./dashboardController";

const latest = new Date("2024-05-01T00:00:00Z");
const previous = new Date("2024-04-01T00:00:00Z");

test("selects every category associated with the latest expense summary and serializes BigInt", async () => {
  let categoryQuery: Prisma.ExpenseByCategoryFindManyArgs | undefined;
  const result = await loadDashboardMetrics({
    products: { async findMany(args) { assert.deepEqual(args.orderBy, { stockQuantity: "desc" }); return []; } },
    salesSummary: { async findMany() { return []; } },
    purchaseSummary: { async findMany() { return []; } },
    expenseSummary: { async findMany(args) {
      assert.deepEqual(args.orderBy, { date: "desc" });
      return [
        { expenseSummaryId: "latest", date: latest, totalExpenses: 80 },
        { expenseSummaryId: "previous", date: previous, totalExpenses: 999 },
      ];
    } },
    expenseByCategory: { async findMany(args) {
      categoryQuery = args;
      return [
        { expenseByCategoryId: "a", expenseSummaryId: "latest", category: "Office", amount: BigInt(50), date: latest },
        { expenseByCategoryId: "b", expenseSummaryId: "latest", category: "Equipment", amount: BigInt(30), date: latest },
      ];
    } },
  });

  assert.deepEqual(categoryQuery, { where: { expenseSummaryId: "latest" }, orderBy: { date: "desc" } });
  assert.deepEqual(result.expenseByCategorySummary.map(category => category.amount), ["50", "30"]);
  assert.doesNotThrow(() => JSON.stringify(result));
});

test("empty expense summaries do not query unrelated categories", async () => {
  const result = await loadDashboardMetrics({
    products: { async findMany() { return []; } },
    salesSummary: { async findMany() { return []; } },
    purchaseSummary: { async findMany() { return []; } },
    expenseSummary: { async findMany() { return []; } },
    expenseByCategory: { async findMany() { assert.fail("No summary exists"); } },
  });
  assert.deepEqual(result.expenseByCategorySummary, []);
});
