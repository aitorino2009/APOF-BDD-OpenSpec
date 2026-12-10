import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_FILE = path.join(ROOT, "data", "server-comandas.json");
const SEED_FILE = path.join(ROOT, "data", "comandas.json");

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  response.end(JSON.stringify(payload));
}

async function readOrders(dataFile) {
  try {
    const raw = await readFile(dataFile, "utf8");
    const orders = JSON.parse(raw);
    return Array.isArray(orders) ? orders : [];
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const seed = JSON.parse(await readFile(SEED_FILE, "utf8"));
    await mkdir(path.dirname(dataFile), { recursive: true });
    await writeFile(dataFile, JSON.stringify(seed, null, 2) + "\n", "utf8");
    return seed;
  }
}

async function writeOrders(dataFile, orders) {
  await mkdir(path.dirname(dataFile), { recursive: true });
  const temporary = dataFile + ".tmp";
  await writeFile(temporary, JSON.stringify(orders, null, 2) + "\n", "utf8");
  await rename(temporary, dataFile);
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 1024 * 1024) throw Object.assign(new Error("Body demasiado grande"), { status: 413 });
  }
  try {
    return JSON.parse(body || "{}");
  } catch {
    throw Object.assign(new Error("JSON no válido"), { status: 400 });
  }
}

function normaliseOrder(input, idFromPath) {
  const id = String(idFromPath ?? input.id ?? "").trim();
  const mesa = String(input.mesa ?? "").trim();
  const plato = String(input.plato ?? "").trim();
  const estado = String(input.estado ?? "Pendiente").trim();
  const allowedStates = new Set(["Pendiente", "En preparación", "Servida"]);
  if (!id || !mesa || !plato || !allowedStates.has(estado)) {
    throw Object.assign(new Error("La comanda requiere id, mesa, plato y un estado válido"), { status: 400 });
  }
  return { id, mesa, plato, estado, sincronizado: true };
}

export function createAppServer({ dataFile = DEFAULT_DATA_FILE } = {}) {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const route = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      });
      return response.end();
    }

    try {
      if (request.method === "GET" && route === "/health") {
        return sendJson(response, 200, { ok: true, service: "comandas-api" });
      }

      if (request.method === "GET" && route === "/api/comandas") {
        return sendJson(response, 200, await readOrders(dataFile));
      }

      if (request.method === "POST" && route === "/api/comandas") {
        const input = await readBody(request);
        const order = normaliseOrder(input);
        const orders = await readOrders(dataFile);
        const index = orders.findIndex((item) => String(item.id) === order.id);
        // Upsert por ID: un reintento tras un timeout no duplica el alta.
        if (index >= 0) orders[index] = order;
        else orders.push(order);
        await writeOrders(dataFile, orders);
        return sendJson(response, 201, order);
      }

      const match = route.match(/^\/api\/comandas\/([^/]+)$/);
      if (request.method === "PUT" && match) {
        const id = decodeURIComponent(match[1]);
        const input = await readBody(request);
        const order = normaliseOrder(input, id);
        const orders = await readOrders(dataFile);
        const index = orders.findIndex((item) => String(item.id) === id);
        if (index < 0) return sendJson(response, 404, { error: "Comanda no encontrada" });
        orders[index] = order;
        await writeOrders(dataFile, orders);
        return sendJson(response, 200, order);
      }

      return sendJson(response, 404, { error: "Ruta no encontrada" });
    } catch (error) {
      console.error("API error:", error);
      return sendJson(response, error.status || 500, { error: error.message || "Error interno" });
    }
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 3000);
  const server = createAppServer({
    dataFile: process.env.DATA_FILE || DEFAULT_DATA_FILE
  });
  server.listen(port, "0.0.0.0", () => {
    console.log(`Comandas API escuchando en http://localhost:${port}`);
  });
}