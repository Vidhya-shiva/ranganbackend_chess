import express from 'express';
import {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  createPaymentOrder,
  checkDuplicate,
  registerForTournament,
  getTournamentRegistrations,
  handleRazorpayWebhook
} from '../controllers/tournamentController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getTournaments);
router.get('/:id', getTournamentById);

// Payment and registration routes
router.post('/:id/create-order', createPaymentOrder);
router.post('/:id/check-duplicate', checkDuplicate);
router.post('/:id/register', registerForTournament);

// Razorpay webhook
router.post('/webhook/razorpay', handleRazorpayWebhook);

// Admin routes (protected)
router.post('/', protect, adminOnly, createTournament);
router.put('/:id', protect, adminOnly, updateTournament);
router.delete('/:id', protect, adminOnly, deleteTournament);
router.get('/:id/registrations', protect, adminOnly, getTournamentRegistrations);

export default router;