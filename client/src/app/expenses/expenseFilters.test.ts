import assert from "node:assert/strict";
import test from "node:test";
import { aggregateExpenses } from "./expenseFilters";

const expenses = [
  { category: "Office", amount: "50", date: "2024-03-01T08:00:00Z" },
  { category: "Office", amount: "75", date: "2024-03-15T08:00:00Z" },
  { category: "Salaries", amount: "100", date: "2024-03-31T23:00:00Z" },
  { category: "Office", amount: "10", date: "2024-04-01T00:00:00Z" },
];

function amounts(...args: Parameters<typeof aggregateExpenses>) {
  return Object.fromEntries(aggregateExpenses(...args).map(({ name, amount }) => [name, amount]));
}

test("sums every row in each category", () => {
  assert.deepEqual(amounts(expenses, "All", "", ""), { Office: 135, Salaries: 100 });
});

test("applies either date bound independently and includes boundary days", () => {
  assert.deepEqual(amounts(expenses, "All", "2024-03-15", ""), { Office: 85, Salaries: 100 });
  assert.deepEqual(amounts(expenses, "All", "", "2024-03-15"), { Office: 125 });
  assert.deepEqual(amounts(expenses, "All", "2024-03-01", "2024-03-31"), { Office: 125, Salaries: 100 });
});

test("filters a category, handles reversed dates and keeps stable colors", () => {
  const all = aggregateExpenses(expenses, "All", "", "");
  const office = aggregateExpenses(expenses, "Office", "2024-03-15", "");
  assert.deepEqual(office, [{ ...all[0], amount: 85 }]);
  assert.deepEqual(aggregateExpenses(expenses, "All", "2024-04-01", "2024-03-01"), []);
});

test("ignores malformed entries without breaking the chart", () => {
  const malformed = [
    { category: "Office", amount: "invalid", date: "2024-03-01" },
    { category: "Office", amount: "4", date: "invalid" },
    { category: "Office", amount: "", date: "2024-03-01" },
  ];
  assert.deepEqual(amounts([...expenses, ...malformed], "All", "", ""), { Office: 135, Salaries: 100 });
});
