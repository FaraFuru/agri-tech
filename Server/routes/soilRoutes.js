import express from 'express';
import { createSoilReport, getSoilReports, reviewSoilReport } from '../controllers/soilController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getSoilReports).post(createSoilReport);
router.patch('/:id/review', authorize('expert', 'admin'), reviewSoilReport);

export default router;

