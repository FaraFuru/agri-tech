import express from 'express';
import {
  deleteUser,
  exportAnalyticsCsv,
  getAllUsers,
  getAuditLogs,
  getPlatformAnalytics,
  toggleVerifyUser,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/analytics', getPlatformAnalytics);
router.get('/analytics/export', exportAnalyticsCsv);
router.get('/users', authorize('admin'), getAllUsers);
router.patch('/users/:id/verify', authorize('admin'), toggleVerifyUser);
router.delete('/users/:id', authorize('admin'), deleteUser);
router.get('/audit-logs', authorize('admin', 'expert'), getAuditLogs);

export default router;

