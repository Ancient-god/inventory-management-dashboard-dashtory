const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");

// Never point this suite at an actual inventory database.
const dbUrl = new URL(process.env.DATABASE_URL || "postgresql://localhost/invalid");
assert.equal(dbUrl.pathname, "/dashtory_test", "integration tests require the isolated dashtory_test database");
assert.ok(["localhost", "127.0.0.1"].includes(dbUrl.hostname), "integration database must be local");
const prisma = new PrismaClient();
let server;
const port = 39171;
const base = "http://127.0.0.1:" + port;
let id, saleId;
async function req(method, route, body) {
  return fetch(base + route, { method, headers: {"Content-Type": "application/json"}, body: body === undefined ? undefined : JSON.stringify(body) });
}
before(async () => {
  server = spawn(process.execPath, ["dist/src/index.js"], { env: {...process.env, PORT: String(port), HOST:"127.0.0.1"}, stdio: "inherit" });
  for(let i=0;i<80;i++){
    try{const r=await req("GET","/products"); if(r.ok)return;}catch{}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw new Error("API not ready");
});
after(async () => {
  try {
    if(saleId) await prisma.sales.deleteMany({where:{saleId}});
    if(id) await prisma.products.deleteMany({where:{productId:id}});
  } finally {
    await prisma.$disconnect();
    server?.kill();
  }
});
test("HTTP catalogue lifecycle, validation and referential integrity", async () => {
  const body={name:"Integration Widget "+randomUUID(), price:95, stockQuantity:8, rating:0};
  const invalid=await req("POST","/products",{...body,stockQuantity:-1});
  assert.equal(invalid.status,400);
  const created=await req("POST","/products",body);
  assert.equal(created.status,201);
  id=(await created.json()).productId;
  const found=await req("GET","/products?search="+encodeURIComponent(body.name.toUpperCase()));
  assert.ok((await found.json()).some(p=>p.productId===id));
  const updated=await req("PUT","/products/"+id,{...body,stockQuantity:12});
  assert.equal(updated.status,200);
  assert.equal((await updated.json()).stockQuantity,12);
  saleId=randomUUID();
  await prisma.sales.create({data:{saleId,productId:id,timestamp:new Date(),quantity:1,unitPrice:95,totalAmount:95}});
  const blocked=await req("DELETE","/products/"+id);
  assert.equal(blocked.status,409);
  assert.ok(await prisma.sales.findUnique({where:{saleId}}));
  assert.ok(await prisma.products.findUnique({where:{productId:id}}));
  await prisma.sales.delete({where:{saleId}});
  saleId=undefined;
  assert.equal((await req("DELETE","/products/"+id)).status,204);
  assert.equal((await req("DELETE","/products/"+id)).status,404);
});
