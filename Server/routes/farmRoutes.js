import express from 'express';
import { createFarm, deleteFarm, getFarms, updateFarm } from '../controllers/farmController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getFarms).post(createFarm);
router.route('/:id').put(updateFarm).delete(deleteFarm);

export default router;

