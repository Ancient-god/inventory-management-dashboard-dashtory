import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { AddressInfo } from "node:net";
import { Server } from "node:http";
import { createApp } from "./app";

let databaseAvailable = true;
let server: Server;
let url: string;
before(async () => {
  await new Promise<void>((resolve) => {
    server = createApp(async () => {
      if (!databaseAvailable) throw new Error("private connection details");
    }).listen(0, "127.0.0.1", resolve);
  });
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(async () => {
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test("health and unknown routes use JSON", async () => {
  const health = await fetch(url + "/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  const missing = await fetch(url + "/missing");
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { message: "Route not found" });
});

test("malformed request body returns safe JSON and CORS headers", async () => {
  const response = await fetch(url + "/products", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
    body: '{"SECRET_VALUE":',
  });
  assert.equal(response.status, 400);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.deepEqual(await response.json(), { message: "Invalid request body" });
});

test("oversized request body returns safe JSON", async () => {
  const response = await fetch(url + "/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "x".repeat(110_000) }),
  });
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { message: "Request body too large" });
});


test("readiness reports unavailable database without disclosing errors; liveness stays healthy", async () => {
  assert.deepEqual(await (await fetch(url + "/ready")).json(), { status: "ready" });
  databaseAvailable = false;
  try {
    const ready = await fetch(url + "/ready");
    assert.equal(ready.status, 503);
    assert.deepEqual(await ready.json(), { status: "unavailable" });
    assert.equal((await fetch(url + "/health")).status, 200);
  } finally {
    databaseAvailable = true;
  }
});
