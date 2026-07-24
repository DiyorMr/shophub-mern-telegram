import express from "express";
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect } from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);
router.post("/", protect, adminMiddleware, createCategory);
router.put("/:id", protect, adminMiddleware, updateCategory);
router.delete("/:id", protect, adminMiddleware, deleteCategory);

export default router;
