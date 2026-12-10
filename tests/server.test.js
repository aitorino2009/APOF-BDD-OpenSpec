import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createAppServer } from "../server.js";

async function withServer(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "comandas-api-"));
  const server = createAppServer({ dataFile: path.join(directory, "orders.json") });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  }
}

test("GET returns the seeded mock orders", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(baseUrl + "/api/comandas");
    assert.equal(response.status, 200);
    const orders = await response.json();
    assert.equal(orders.length, 2);
    assert.equal(orders[0].mesa, "Mesa 2");
  });
});

test("POST creates an order and is idempotent by ID", async () => {
  await withServer(async (baseUrl) => {
    const order = { id: "local-1", mesa: "Mesa 7", plato: "Agua", estado: "Pendiente" };
    const first = await fetch(baseUrl + "/api/comandas", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order)
    });
    const retry = await fetch(baseUrl + "/api/comandas", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order)
    });
    assert.equal(first.status, 201);
    assert.equal(retry.status, 201);
    const all = await (await fetch(baseUrl + "/api/comandas")).json();
    assert.equal(all.filter((item) => item.id === "local-1").length, 1);
  });
});

test("PUT updates an existing order and returns 404 for an unknown ID", async () => {
  await withServer(async (baseUrl) => {
    const update = { mesa: "Mesa 2", plato: "Milanesa", estado: "Servida" };
    const response = await fetch(baseUrl + "/api/comandas/1", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(update)
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).estado, "Servida");
    const missing = await fetch(baseUrl + "/api/comandas/missing", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(update)
    });
    assert.equal(missing.status, 404);
  });
});

test("invalid orders return HTTP 400", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(baseUrl + "/api/comandas", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "x", mesa: "", plato: "" })
    });
    assert.equal(response.status, 400);
  });
});