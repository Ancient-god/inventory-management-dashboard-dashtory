import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { AddressInfo } from "node:net";
import { Server } from "node:http";
import express from "express";
import { Prisma, Products } from "@prisma/client";
import { createProductRouter } from "../routes/productRoutes";
import { ProductStore } from "./productController";

const records = new Map<string, Products>();
let searchArgs: Prisma.ProductsFindManyArgs | undefined;
const knownError = (code: string) => new Prisma.PrismaClientKnownRequestError("test", {
  code, clientVersion: "test",
});

const store: ProductStore = {
  async findMany(args) {
    searchArgs = args;
    return Array.from(records.values());
  },
  async create({ data }) {
    if (records.has(data.productId)) throw knownError("P2002");
    const product = {
      productId: data.productId, name: data.name, price: data.price,
      rating: data.rating ?? null, stockQuantity: data.stockQuantity,
    };
    records.set(product.productId, product);
    return product;
  },
  async delete({ where }) {
    const id = where.productId!;
    if (id === "with-history") throw knownError("P2003");
    const product = records.get(id);
    if (!product) throw knownError("P2025");
    records.delete(id);
    return product;
  },
};

let server: Server;
let url: string;
before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/products", createProductRouter(store));
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/products`;
});
after(async () => {
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});
const create = (body: object) => fetch(url, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});
const valid = { name: "  Keyboard  ", price: 99.5, stockQuantity: 0, rating: 0 };

test("creates a product with generated identity, trimmed name and zero rating", async () => {
  const first = await create(valid);
  assert.equal(first.status, 201);
  const a = await first.json() as Products;
  const second = await create(valid);
  const b = await second.json() as Products;
  assert.equal(second.status, 201);
  assert.equal(a.name, "Keyboard");
  assert.equal(a.stockQuantity, 0);
  assert.equal(a.rating, 0);
  assert.notEqual(a.productId, b.productId);
});

test("rejects invalid values before any store write", async () => {
  const count = records.size;
  for (const invalid of [
    { ...valid, name: " " }, { ...valid, price: -1 }, { ...valid, price: "99" },
    { ...valid, stockQuantity: 1.5 }, { ...valid, stockQuantity: 2147483648 },
    { ...valid, rating: 5.1 }, { ...valid, productId: "" },
  ]) {
    assert.equal((await create(invalid)).status, 400);
  }
  assert.equal(records.size, count);
});

test("reports duplicate IDs and protected or missing products accurately", async () => {
  assert.equal((await create({ ...valid, productId: "example" })).status, 201);
  assert.equal((await create({ ...valid, productId: "example" })).status, 409);
  assert.equal((await fetch(`${url}/with-history`, { method: "DELETE" })).status, 409);
  assert.equal((await fetch(`${url}/unknown`, { method: "DELETE" })).status, 404);
  assert.equal((await fetch(`${url}/example`, { method: "DELETE" })).status, 204);
  assert.equal(records.has("example"), false);
  assert.equal((await fetch(`${url}/example`, { method: "DELETE" })).status, 404);
});

test("search is case insensitive and whitespace is ignored", async () => {
  assert.equal((await fetch(`${url}?search=%20KEYBOARD%20`)).status, 200);
  assert.deepEqual(searchArgs?.where, { name: { contains: "KEYBOARD", mode: "insensitive" } });
  assert.equal((await fetch(`${url}?search=%20`)).status, 200);
  assert.deepEqual(searchArgs?.where, {});
  assert.equal((await fetch(`${url}?search=a&search=b`)).status, 400);
});
