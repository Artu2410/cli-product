import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import { hashPassword } from "../src/utils/password.js";

const PASSWORD = "clave-solo-para-pruebas";
const SECRET = "x".repeat(40);
Object.assign(process.env, {
  VERCEL: "1",
  JWT_SECRET: SECRET,
  ADMIN_EMAIL: "admin@example.test",
  ADMIN_PASSWORD_HASH: hashPassword(PASSWORD),
  FIREBASE_API_KEY: "prueba",
  FIREBASE_PROJECT_ID: "prueba",
  FIREBASE_APP_ID: "prueba",
});

let server;
let base;
before(async () => {
  const { default: app } = await import("../app.js");
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => {
  server.close();
  server.closeAllConnections();
  // Firestore deja conexiones abiertas aunque no se use.
  setTimeout(() => process.exit(), 100).unref();
});

const post = (path, body, token) =>
  fetch(base + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
const login = (email, password) => post("/api/auth/login", { email, password });

test("el administrador entra y puede llegar a crear productos", async () => {
  const response = await login("Admin@example.test", PASSWORD);
  assert.equal(response.status, 200);
  const { token } = await response.json();
  // 422 = pasó la autorización y falló la validación, sin tocar Firestore.
  assert.equal((await post("/api/products", {}, token)).status, 422);
});

test("las credenciales antiguas del código ya no sirven", async () => {
  assert.equal((await login("user@email.com", "strongPass123")).status, 401);
});

test("rechaza crear productos sin token, sin rol admin o con el secreto antiguo", async () => {
  const user = { id: 2, email: "otro@example.test" };
  assert.equal((await post("/api/products", {})).status, 401);
  assert.equal(
    (await post("/api/products", {}, jwt.sign({ ...user, admin: false }, SECRET))).status,
    403
  );
  assert.equal(
    (await post("/api/products", {}, jwt.sign({ ...user, admin: true }, "default_jwt_secret"))).status,
    403
  );
});

test("no escribe la contraseña en los logs", async (t) => {
  const log = t.mock.method(console, "log", () => {});
  await login("admin@example.test", "contraseña-secreta");
  assert.equal(log.mock.callCount(), 0);
});

test("limita los intentos de login", async () => {
  let status;
  for (let i = 0; i < 11; i += 1) {
    status = (await login("admin@example.test", "incorrecta")).status;
  }
  assert.equal(status, 429);

  const otherIp = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": "203.0.113.7" },
    body: JSON.stringify({ email: "admin@example.test", password: PASSWORD }),
  });
  assert.equal(otherIp.status, 200, "otra IP no debe quedar bloqueada");
});
