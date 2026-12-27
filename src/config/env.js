import dotenv from "dotenv";
dotenv.config({ quiet: true });

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Revisa el archivo .env`);
  }
  return value;
};

const jwtSecret = required("JWT_SECRET");
if (jwtSecret.length < 32) {
  throw new Error("JWT_SECRET debe tener al menos 32 caracteres aleatorios.");
}

export const env = {
  jwtSecret,
  adminEmail: required("ADMIN_EMAIL").toLowerCase(),
  adminPasswordHash: required("ADMIN_PASSWORD_HASH"),
};
