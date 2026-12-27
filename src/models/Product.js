import { getDb } from "../config/firebase.js";

const products = () => getDb().collection("products");

const mapSnapshot = (snapshot) => ({
  id: snapshot.id,
  ...snapshot.data(),
});

export const getProducts = async () => {
  const snapshot = await products().get();
  return snapshot.docs.map(mapSnapshot);
};

export const getProductById = async (id) => {
  const snapshot = await products().doc(id).get();
  return snapshot.exists ? mapSnapshot(snapshot) : null;
};

export const createProduct = async (productData) => {
  const docRef = await products().add(productData);
  return {
    id: docRef.id,
    ...productData,
  };
};

export const updateProduct = async (id, updates) => {
  const productRef = products().doc(id);
  const snapshot = await productRef.get();
  if (!snapshot.exists) return null;
  await productRef.update(updates);
  return {
    id,
    ...snapshot.data(),
    ...updates,
  };
};

export const deleteProduct = async (id) => {
  const productRef = products().doc(id);
  const snapshot = await productRef.get();
  if (!snapshot.exists) return false;
  await productRef.delete();
  return true;
};
