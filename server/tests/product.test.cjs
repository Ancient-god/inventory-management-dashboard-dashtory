const test = require("node:test");
const assert = require("node:assert/strict");
const { parseProduct, newProduct, ProductValidationError } = require("../dist/src/domain/product");
const good = { name: " Widget  ", price: 12.5, stockQuantity: 0, rating: 0 };
test("normalizes whitespace and preserves zero values", () => {
  assert.deepEqual(parseProduct(good), { name: "Widget", price: 12.5, stockQuantity: 0, rating: 0 });
});
test("allocates fresh server-owned identifiers", () => {
  const a = newProduct({...good, productId: "untrusted"});
  const b = newProduct(good);
  assert.match(a.productId, /^[0-9a-f-]{36}$/);
  assert.notEqual(a.productId, b.productId);
});
test("optional rating is null", () => assert.equal(parseProduct({...good, rating: undefined}).rating, null));
for (const [key, val] of [["name", " "], ["price", -1], ["price", Infinity], ["price", "2"], ["stockQuantity", -1], ["stockQuantity", 1.5], ["stockQuantity", 2147483648], ["rating", 5.1], ["rating", NaN]]) {
  test("rejects invalid " + key + " " + val, () => assert.throws(() => parseProduct({...good, [key]: val}), ProductValidationError));
}
test("rejects non-object input", () => assert.throws(() => parseProduct(null), ProductValidationError));
