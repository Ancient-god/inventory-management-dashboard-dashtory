import assert from "node:assert/strict";
import test from "node:test";
import { assertLocalSeedAllowed, seedDemoData } from "./seedFixtures";

const local = {
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://demo:secret@localhost:5432/dashtory_dev",
  DASHTORY_ALLOW_DEMO_SEED: "1",
};

test("demo seed requires deliberate opt-in and rejects production, remote and invalid URLs", () => {
  assert.doesNotThrow(() => assertLocalSeedAllowed(local));
  for (const overrides of [
    { DASHTORY_ALLOW_DEMO_SEED: undefined },
    { NODE_ENV: "production" },
    { DATABASE_URL: "postgresql://demo:secret@db.example.test/dashtory" },
    { DATABASE_URL: "postgresql://localhost/dashtory?host=db.example.test" },
    { DATABASE_URL: "postgresql://localhost" },
    { DATABASE_URL: "file:///tmp/db" },
    { DATABASE_URL: "not a URL" },
  ]) {
    assert.throws(() => assertLocalSeedAllowed({ ...local, ...overrides }),
      (error: Error) => error.message.startsWith("Seed refused:") && !error.message.includes("secret"));
  }
});

const order = [
  "products", "sales", "salesSummary", "purchases", "purchaseSummary",
  "expenses", "expenseSummary", "expenseByCategory", "users",
];

test("fixtures are inserted dependency-first and do not overwrite existing IDs", async () => {
  const calls: string[] = [];
  const mock = Object.fromEntries(order.map(model => [model, {
    async createMany(args: { data: unknown[]; skipDuplicates: boolean }) {
      assert.equal(args.skipDuplicates, true);
      assert.ok(Array.isArray(args.data) && args.data.length > 0);
      calls.push(model);
      return { count: args.data.length };
    },
  }])) as unknown as Parameters<typeof seedDemoData>[0];

  await seedDemoData(mock);
  assert.deepEqual(calls, order);
});

test("a failed insertion is propagated so the caller transaction can roll back", async () => {
  const calls: string[] = [];
  const mock = Object.fromEntries(order.map(model => [model, {
    async createMany() {
      calls.push(model);
      if (model === "sales") throw new Error("foreign key error");
      return { count: 1 };
    },
  }])) as unknown as Parameters<typeof seedDemoData>[0];
  await assert.rejects(seedDemoData(mock), /foreign key error/);
  assert.deepEqual(calls, ["products", "sales"]);
});
