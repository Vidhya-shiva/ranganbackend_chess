import express from 'express';
import {
  getAllWeeklyTournaments,
  getActiveWeeklyTournament,
  getWeeklyTournamentById,
  createWeeklyTournament,
  updateWeeklyTournament,
  deleteWeeklyTournament,
  toggleTournamentStatus,
} from '../controllers/weeklyTournamentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllWeeklyTournaments);
router.get('/active', getActiveWeeklyTournament);
router.get('/:id', getWeeklyTournamentById);

// Protected/Admin routes
router.post('/', protect, createWeeklyTournament);
router.put('/:id', protect, updateWeeklyTournament);
router.delete('/:id', protect, deleteWeeklyTournament);
router.patch('/:id/toggle', protect, toggleTournamentStatus);

export default router;