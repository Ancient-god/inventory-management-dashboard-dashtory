import assert from "node:assert/strict";
import { test } from "node:test";
import { productListState } from "./productListState";

test("pending search and failed search never render old product rows", () => {
  assert.equal(productListState(undefined, true, false), "loading");
  assert.equal(productListState([{ productId: "old" }], true, false), "loading");
  assert.equal(productListState([{ productId: "old" }], false, true), "error");
  assert.equal(productListState(undefined, false, true), "error");
});

test("successful current search renders results or an explicit empty state", () => {
  assert.equal(productListState([], false, false), "empty");
  assert.equal(productListState([{ productId: "match" }], false, false), "ready");
});
