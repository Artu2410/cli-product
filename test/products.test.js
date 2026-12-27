import assert from "node:assert/strict";
import { after, before, beforeEach, mock, test } from "node:test";
import jwt from "jsonwebtoken";
import { hashPassword } from "../src/utils/password.js";

Object.assign(process.env, {
  JWT_SECRET: "y".repeat(40),
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_PASSWORD_HASH: hashPassword("clave-solo-para-pruebas"),
});

// Firestore en memoria con la misma forma que firebase-admin.
let docs;
let failure = null;
const snapshot = (id) => ({ id, exists: docs.has(id), data: () => docs.get(id) });
const collection = () => ({
  get: async () => {
    if (failure) throw failure;
    return { docs: [...docs.keys()].map(snapshot) };
  },
  add: async (data) => {
    docs.set("nuevo", data);
    return { id: "nuevo" };
  },
  doc: (id) => ({
    get: async () => snapshot(id),
    update: async (data) => docs.set(id, { ...docs.get(id), ...data }),
    delete: async () => docs.delete(id),
  }),
});
mock.module("../src/config/firebase.js", { namedExports: { getDb: () => ({ collection }) } });

let server;
let base;
before(async () => {
  const { default: app } = await import("../app.js");
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}/api/products`;
});
after(() => {
  server.close();
  server.closeAllConnections();
});
beforeEach(() => {
  failure = null;
  docs = new Map([["bosu", { name: "Mini bosu", price: 35000, categoria: "rehabilitación" }]]);
});

const token = jwt.sign({ id: 1, admin: true }, process.env.JWT_SECRET);
const send = (method, path = "", body) =>
  fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });

test("lista y consulta productos sin iniciar sesión", async () => {
  const list = await fetch(base);
  assert.equal(list.status, 200);
  assert.deepEqual((await list.json()).map((p) => p.id), ["bosu"]);
  assert.equal((await (await fetch(`${base}/bosu`)).json()).name, "Mini bosu");
  assert.equal((await fetch(`${base}/no-existe`)).status, 404);
});

test("un administrador crea, edita y borra productos", async () => {
  const created = await send("POST", "", { name: "Pelota", price: 9000, categoria: "rehabilitación" });
  assert.equal(created.status, 201);
  assert.equal((await created.json()).id, "nuevo");
  assert.equal((await send("PUT", "/bosu", { price: 40000 })).status, 200);
  assert.equal(docs.get("bosu").price, 40000);
  assert.ok((await send("DELETE", "/bosu")).ok);
  assert.equal(docs.has("bosu"), false);
});

test("un ID con barras no llega a otros documentos", async () => {
  for (const id of ["bosu%2Fprivado%2Fdoc", "..%2Fusuarios%2F1", "__interno__"]) {
    assert.equal((await fetch(`${base}/${id}`)).status, 400, id);
  }
  assert.equal((await send("PUT", "/bosu%2Fprivado%2Fdoc", { price: 1 })).status, 400);
  assert.equal((await send("DELETE", "/bosu%2Fprivado%2Fdoc")).status, 400);
});

test("no muestra los errores internos", async (t) => {
  t.mock.method(console, "error", () => {});
  failure = new Error("detalle interno del proyecto");
  const response = await fetch(base);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Error interno del servidor" });
});
