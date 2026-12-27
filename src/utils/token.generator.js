import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const generateToken = ({ id, email, admin }) =>
  jwt.sign({ id, email, admin }, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
