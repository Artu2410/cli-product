import { createInterface } from "node:readline/promises";
import { hashPassword } from "../src/utils/password.js";

const rl = createInterface({ input: process.stdin, output: process.stderr });
const password = await rl.question("Contraseña del administrador (mínimo 12 caracteres): ");
rl.close();

if (password.length < 12) {
  console.error("La contraseña debe tener al menos 12 caracteres.");
  process.exit(1);
}

console.log(`ADMIN_PASSWORD_HASH=${hashPassword(password)}`);
