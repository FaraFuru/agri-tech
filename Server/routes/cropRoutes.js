import express from 'express';
import {
  addCropTreatment,
  createCrop,
  deleteCrop,
  getCrops,
  updateCrop,
} from '../controllers/cropController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getCrops).post(createCrop);
router.route('/:id').put(updateCrop).delete(deleteCrop);
router.post('/:id/treatments', addCropTreatment);

export default router;

