import express from "express";
import {
  loginAdmin,
  getAdminProfile,
  createAdmin,
  changePassword,
  forgotPassword,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/login", loginAdmin);
router.post("/create", createAdmin);
router.post("/forgot-password", forgotPassword);

// Protected routes
router.get("/profile", protect, getAdminProfile);
router.put("/change-password", protect, changePassword);

export default router;