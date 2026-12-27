import "dotenv/config";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const readServiceAccount = () => {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) throw new Error("Falta la variable de entorno FIREBASE_SERVICE_ACCOUNT.");

  try {
    return JSON.parse(raw);
  } catch {
    // El error original puede incluir parte de la clave: no se propaga.
    throw new Error("FIREBASE_SERVICE_ACCOUNT no contiene un JSON válido.");
  }
};

let db;

// Se conecta en el primer uso: si falta la clave fallan los productos, no toda la API.
export const getDb = () => {
  db ??= getFirestore(initializeApp({ credential: cert(readServiceAccount()) }));
  return db;
};
