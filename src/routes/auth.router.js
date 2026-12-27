import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { login } from "../controllers/auth.controllers.js";

const router = Router();

// prefijo: /api/auth

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Prueba de nuevo en 15 minutos." },
});

router.post("/login", loginLimiter, login);

export default router;
