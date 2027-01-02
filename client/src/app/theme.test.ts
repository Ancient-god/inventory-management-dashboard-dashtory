import assert from "node:assert/strict";
import test from "node:test";
import { syncDocumentTheme } from "./theme";

test("theme transitions remove stale opposite classes without touching other classes", () => {
  const classes = new Set(["light", "dark", "app"]);
  const classList = {
    toggle(token: string, force?: boolean) {
      const present = force ?? !classes.has(token);
      if (present) classes.add(token);
      else classes.delete(token);
      return present;
    },
  };

  syncDocumentTheme(classList, false);
  assert.deepEqual(classes, new Set(["light", "app"]));
  syncDocumentTheme(classList, true);
  assert.deepEqual(classes, new Set(["dark", "app"]));
  syncDocumentTheme(classList, true);
  assert.deepEqual(classes, new Set(["dark", "app"]));
  syncDocumentTheme(classList, false);
  assert.deepEqual(classes, new Set(["light", "app"]));
});
