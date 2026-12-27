import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

// Formato guardado: <sal en hex>:<hash en hex>
export const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, KEY_LENGTH).toString("hex")}`;
};

export const verifyPassword = (password, stored) => {
  const [salt, hash] = String(stored).split(":");
  const expected = Buffer.from(hash || "", "hex");
  if (!salt || expected.length !== KEY_LENGTH) return false;
  return timingSafeEqual(scryptSync(password, salt, KEY_LENGTH), expected);
};
