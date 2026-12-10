import express from 'express';
import {
  createCropGuide,
  deleteCropGuide,
  getCropGuideById,
  getCropGuides,
  updateCropGuide,
} from '../controllers/cropGuideController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCropGuides);
router.get('/:id', getCropGuideById);
router.post('/', protect, authorize('admin', 'expert'), createCropGuide);
router.put('/:id', protect, authorize('admin', 'expert'), updateCropGuide);
router.delete('/:id', protect, authorize('admin'), deleteCropGuide);

export default router;

