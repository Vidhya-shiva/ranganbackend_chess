import express from "express";
import {
  createEnrollment,
  getAllEnrollments,
  getEnrollmentById,
  updateEnrollment,
  deleteEnrollment,
} from "../controllers/enrollmentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route - anyone can submit enrollment
router.post("/", createEnrollment);

// Admin routes - require authentication
router.get("/", protect, getAllEnrollments);
router.get("/:id", protect, getEnrollmentById);
router.put("/:id", protect, updateEnrollment);
router.delete("/:id", protect, deleteEnrollment);

export default router;