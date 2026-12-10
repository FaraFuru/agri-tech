import express from 'express';
import adminRoutes from './adminRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import cropGuideRoutes from './cropGuideRoutes.js';
import cropRoutes from './cropRoutes.js';
import farmRoutes from './farmRoutes.js';
import forumRoutes from './forumRoutes.js';
import pestAlertRoutes from './pestAlertRoutes.js';
import productRoutes from './productRoutes.js';
import soilRoutes from './soilRoutes.js';
import userRoutes from './userRoutes.js';
import weatherRoutes from './weatherRoutes.js';

const router = express.Router();

router.use('/users', userRoutes);
router.use('/farms', farmRoutes);
router.use('/crops', cropRoutes);
router.use('/crop-guides', cropGuideRoutes);
router.use('/soil-reports', soilRoutes);
router.use('/weather', weatherRoutes);
router.use('/pest-alerts', pestAlertRoutes);
router.use('/products', productRoutes);
router.use('/bookings', bookingRoutes);
router.use('/forum', forumRoutes);
router.use('/admin', adminRoutes);

export default router;

