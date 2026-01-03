import express from 'express';
import { upload, uploadImage, uploadMultiple, uploadTournamentDocuments } from '../controllers/uploadController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected route for single file upload (image or video) - Admin only
router.post('/', protect, adminOnly, upload.single('image'), uploadImage);

// Protected route for multiple files upload - Admin only
router.post('/multiple', protect, adminOnly, upload.array('files', 5), uploadMultiple);

// ✅ UPDATED: Public route for tournament registration documents
// Allows multiple files with different field names
router.post('/tournament-documents', upload.fields([
  { name: 'photoId', maxCount: 1 },
  { name: 'aadharNo', maxCount: 1 },
  { name: 'screenshotUpload', maxCount: 1 },
  { name: 'paymentScreenshot', maxCount: 1 },  // ✅ User payment screenshot
  { name: 'paymentQRCode', maxCount: 1 },      // ✅ Admin QR code upload - CRITICAL!
  { name: 'qrCode', maxCount: 1 },             // ✅ Alternative field name
  { name: 'idProof', maxCount: 1 },
  { name: 'birthCertificate', maxCount: 1 },
  { name: 'document', maxCount: 1 },
  // Add any other document fields your registration form uses
]), uploadTournamentDocuments);

export default router;