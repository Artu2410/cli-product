import jsonwebtoken from "jsonwebtoken";
import { env } from "../config/env.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Acceso denegado. Token no proporcionado o formato inválido." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jsonwebtoken.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Token inválido o expirado." });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.admin !== true) {
    return res.status(403).json({ error: "Se requiere un usuario administrador." });
  }
  next();
};
