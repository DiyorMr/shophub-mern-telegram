import express from "express";
import {
  getUsers,
  getUserById,
  toggleUserStatus,
  updateProfile,
  updatePassword,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Self-service routes (must come before /:id to avoid route collision)
router.put("/profile", protect, updateProfile);
router.put("/password", protect, updatePassword);

// Admin-only user management
router.get("/", protect, adminMiddleware, getUsers);
router.get("/:id", protect, adminMiddleware, getUserById);
router.put("/:id/status", protect, adminMiddleware, toggleUserStatus);

export default router;
