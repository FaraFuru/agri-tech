import express from 'express';
import { createPestAlert, getPestAlerts, updatePestAlert } from '../controllers/pestAlertController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPestAlerts);
router.post('/', protect, createPestAlert);
router.patch('/:id', protect, authorize('expert', 'admin'), updatePestAlert);

export default router;

