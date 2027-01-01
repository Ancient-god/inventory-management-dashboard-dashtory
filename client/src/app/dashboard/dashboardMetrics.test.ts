import assert from "node:assert/strict";
import test from "node:test";
import { averageReportedChange, sortChronologically } from "./dashboardMetrics";

test("sorts API records oldest-to-newest without mutating newest-first cache data", () => {
  const rows = [{ date: "2024-03-01" }, { date: "2024-02-01" }, { date: "2024-01-01" }];
  assert.deepEqual(sortChronologically(rows).map(row => row.date), ["2024-01-01", "2024-02-01", "2024-03-01"]);
  assert.equal(rows[0].date, "2024-03-01");
});

test("averages only reported finite changes, preserving zero and negative values", () => {
  const rows = [{ changePercentage: -20 }, { changePercentage: null }, { changePercentage: 0 }, {}, { changePercentage: NaN }];
  assert.equal(averageReportedChange(rows), -10);
  assert.equal(averageReportedChange([{ changePercentage: null }, {}]), null);
});
