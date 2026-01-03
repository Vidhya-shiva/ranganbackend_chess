import express from "express";
import {
  getAllCoaches,
  getCoachById,
  createCoach,
  updateCoach,
  deleteCoach,
} from "../controllers/masterController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCoaches);
router.get("/:id", getCoachById);

// Protected Admin routes
router.post("/", protect, adminOnly, createCoach);
router.put("/:id", protect, adminOnly, updateCoach);
router.delete("/:id", protect, adminOnly, deleteCoach);

export default router;