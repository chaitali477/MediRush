import express from 'express';
import { createEmergency, getEmergencies, updateEmergencyStatus } from '../controllers/emergencyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createEmergency);
router.get('/', protect, getEmergencies);
router.patch('/:id', protect, updateEmergencyStatus);

export default router;
