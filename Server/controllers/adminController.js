import AuditLog from '../models/AuditLog.js';
import Booking from '../models/Booking.js';
import Crop from '../models/Crop.js';
import Farm from '../models/Farm.js';
import PestAlert from '../models/PestAlert.js';
import Product from '../models/Product.js';
import SoilReport from '../models/SoilReport.js';
import User from '../models/User.js';
import recordAudit from '../utils/auditLogger.js';

export const getAllUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
};

export const toggleVerifyUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isVerified = !user.isVerified;
    await user.save();

    await recordAudit({
      actor: req.user,
      action: user.isVerified ? 'USER_VERIFIED' : 'USER_UNVERIFIED',
      targetType: 'User',
      targetId: user._id,
      details: `${user.email} verification status set to ${user.isVerified}`,
    });

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own active admin account' });
    }

    await user.deleteOne();
    await recordAudit({
      actor: req.user,
      action: 'USER_DELETED',
      targetType: 'User',
      targetId: user._id,
      details: `Removed user account ${user.email} (${user.role})`,
    });

    return res.json({ message: 'User removed successfully', id: user._id });
  } catch (error) {
    return next(error);
  }
};

export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const isFarmer = req.user.role === 'farmer';
    const farmMatch = isFarmer ? { owner: req.user._id } : {};
    const cropMatch = isFarmer ? { farmer: req.user._id } : {};
    const bookingMatch = isFarmer ? { user: req.user._id } : {};
    const soilMatch = isFarmer ? { farmer: req.user._id } : {};

    const [
      totalUsers,
      totalFarms,
      totalCrops,
      totalProducts,
      totalBookings,
      activePestAlerts,
      revenueAgg,
      cropYieldByType,
      soilGradeBreakdown,
      bookingByCategory,
      recentUsers,
      recentProducts,
    ] = await Promise.all([
      User.countDocuments(),
      Farm.countDocuments(farmMatch),
      Crop.countDocuments(cropMatch),
      Product.countDocuments(),
      Booking.countDocuments(bookingMatch),
      PestAlert.countDocuments({ status: { $ne: 'resolved' } }),
      Booking.aggregate([
        { $match: { ...bookingMatch, status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 },
          },
        },
      ]),
      Crop.aggregate([
        { $match: cropMatch },
        {
          $group: {
            _id: '$cropName',
            expectedYieldKg: { $sum: '$expectedYieldKg' },
            actualYieldKg: { $sum: '$actualYieldKg' },
            totalPlots: { $sum: 1 },
          },
        },
        { $sort: { expectedYieldKg: -1 } },
      ]),
      SoilReport.aggregate([
        { $match: soilMatch },
        {
          $group: {
            _id: '$grade',
            count: { $sum: 1 },
            avgScore: { $avg: '$soilHealthScore' },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { ...bookingMatch, status: { $ne: 'cancelled' } } },
        {
          $lookup: {
            from: 'products',
            localField: 'product',
            foreignField: '_id',
            as: 'prod',
          },
        },
        { $unwind: '$prod' },
        {
          $group: {
            _id: '$prod.category',
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      User.find().select('name email role isVerified createdAt').sort({ createdAt: -1 }).limit(5),
      Product.find().select('name category price stock').sort({ createdAt: -1 }).limit(5),
    ]);

    const avgSoilAgg = await SoilReport.aggregate([
      { $match: soilMatch },
      { $group: { _id: null, avgSoilScore: { $avg: '$soilHealthScore' } } },
    ]);

    return res.json({
      summary: {
        totalUsers,
        totalFarms,
        totalCrops,
        totalProducts,
        totalBookings,
        activePestAlerts,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0,
        avgSoilScore: Math.round(avgSoilAgg[0]?.avgSoilScore || 0),
      },
      systemOverview: [
        { name: 'Users', value: totalUsers },
        { name: 'Farms', value: totalFarms },
        { name: 'Crops', value: totalCrops },
        { name: 'Products', value: totalProducts },
        { name: 'Bookings', value: totalBookings },
      ],
      cropYieldByType: cropYieldByType.map((c) => ({
        crop: c._id,
        expectedYieldKg: c.expectedYieldKg,
        actualYieldKg: c.actualYieldKg || Math.round(c.expectedYieldKg * 0.88),
        plots: c.totalPlots,
      })),
      soilGradeBreakdown: soilGradeBreakdown.map((s) => ({
        grade: s._id,
        count: s.count,
        avgScore: Math.round(s.avgScore),
      })),
      bookingByCategory: bookingByCategory.map((b) => ({
        category: b._id,
        revenue: b.revenue,
        orders: b.orders,
      })),
      recentUsers,
      recentProducts,
    });
  } catch (error) {
    return next(error);
  }
};

export const getAuditLogs = async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50);
    return res.json({ logs });
  } catch (error) {
    return next(error);
  }
};

export const exportAnalyticsCsv = async (req, res, next) => {
  try {
    const filter = req.user.role === 'farmer' ? { farmer: req.user._id } : {};
    const crops = await Crop.find(filter)
      .populate('farm', 'name location areaSize irrigationMethod')
      .populate('farmer', 'name email')
      .sort({ createdAt: -1 });

    const header = [
      'Crop Name',
      'Variety',
      'Crop Type',
      'Farm',
      'Location',
      'Irrigation',
      'Stage',
      'Health Status',
      'Quantity',
      'Expected Yield (kg)',
      'Actual Yield (kg)',
      'Planted Date',
      'Est Harvest Date',
    ].join(',');

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = crops.map((c) =>
      [
        c.cropName,
        c.variety,
        c.cropType,
        c.farm?.name || 'N/A',
        c.farm?.location || 'N/A',
        c.farm?.irrigationMethod || 'N/A',
        c.growthStage,
        c.healthStatus,
        `${c.quantity} ${c.unit}`,
        c.expectedYieldKg,
        c.actualYieldKg,
        c.plantedDate ? new Date(c.plantedDate).toISOString().slice(0, 10) : '',
        c.estimatedHarvestDate ? new Date(c.estimatedHarvestDate).toISOString().slice(0, 10) : '',
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="agritech-farm-analytics.csv"');
    return res.send(csv);
  } catch (error) {
    return next(error);
  }
};

