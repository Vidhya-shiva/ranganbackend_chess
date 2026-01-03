import express from "express";
import {
  getPuzzles,
  getPuzzleById,
  getPuzzleByDate,
  getTodayPuzzle,
  createPuzzle,
  updatePuzzle,
  deletePuzzle,
} from "../controllers/puzzleController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPuzzles);
router.get("/today", getTodayPuzzle);
router.get("/date/:date", getPuzzleByDate);
router.get("/:id", getPuzzleById);

// Admin routes
router.post("/", protect, admin, createPuzzle);
router.put("/:id", protect, admin, updatePuzzle);
router.delete("/:id", protect, admin, deletePuzzle);

export default router;