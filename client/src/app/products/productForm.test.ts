import assert from "node:assert/strict";
import test from "node:test";
import { mutationErrorMessage, toNewProduct } from "./productForm";

const fields = { name: "  Keyboard  ", price: "99.5", stockQuantity: "0", rating: "0" };

test("trims names and preserves valid zero values", () => {
  assert.deepEqual(toNewProduct(fields), { name: "Keyboard", price: 99.5, stockQuantity: 0, rating: 0 });
  assert.equal(toNewProduct({ ...fields, rating: "" }).rating, undefined);
});

test("rejects whitespace names, empty numerics, fractions in stock and invalid ratings", () => {
  for (const invalid of [
    { name: " " }, { price: "" }, { price: "Infinity" }, { price: "-1" },
    { stockQuantity: "" }, { stockQuantity: "2.1" }, { stockQuantity: "-1" },
    { rating: "5.1" }, { rating: "NaN" },
  ]) {
    assert.throws(() => toNewProduct({ ...fields, ...invalid }));
  }
});

test("shows API error messages and a safe fallback", () => {
  assert.equal(mutationErrorMessage({ status: 409, data: { message: "Conflict" } }, "fallback"), "Conflict");
  assert.equal(mutationErrorMessage(new Error("Invalid data"), "fallback"), "Invalid data");
  assert.equal(mutationErrorMessage({ status: "FETCH_ERROR" }, "fallback"), "fallback");
});
