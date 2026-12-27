import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { requireAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Prefijo: /api/products
router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", verifyToken, requireAdmin, createProduct);
router.put("/:id", verifyToken, requireAdmin, updateProduct);
router.delete("/:id", verifyToken, requireAdmin, deleteProduct);

export default router;