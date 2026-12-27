import { env } from "../config/env.js";
import { verifyPassword } from "../utils/password.js";
import { generateToken } from "../utils/token.generator.js";

export const login = (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ error: "Email y password son requeridos" });
  }

  // Se comprueba siempre la contraseña para que el tiempo de respuesta no delate el email.
  const passwordOk = verifyPassword(password, env.adminPasswordHash);
  const emailOk = email.trim().toLowerCase() === env.adminEmail;

  if (!emailOk || !passwordOk) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const user = { id: 1, name: "Administrador", email: env.adminEmail, admin: true };

  return res.json({
    message: "Login exitoso",
    token: generateToken(user),
    user,
  });
};
