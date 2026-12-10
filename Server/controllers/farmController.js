import Farm from '../models/Farm.js';
import recordAudit from '../utils/auditLogger.js';

export const getFarms = async (req, res, next) => {
  try {
    const filter = req.user.role === 'farmer' ? { owner: req.user._id } : {};
    const farms = await Farm.find(filter)
      .populate('owner', 'name email region phone')
      .sort({ createdAt: -1 });
    return res.json({ farms });
  } catch (error) {
    return next(error);
  }
};

export const createFarm = async (req, res, next) => {
  try {
    const {
      name,
      location,
      latitude,
      longitude,
      areaSize,
      soilType,
      irrigationMethod,
      primaryCrop,
      establishedDate,
      status,
    } = req.body;

    if (!name || !location || !areaSize || !primaryCrop) {
      return res.status(400).json({ message: 'Farm name, location, area size, and primary crop are required' });
    }

    const farm = await Farm.create({
      owner: req.user._id,
      name: name.trim(),
      location: location.trim(),
      latitude: latitude !== undefined && latitude !== '' ? Number(latitude) : 17.385,
      longitude: longitude !== undefined && longitude !== '' ? Number(longitude) : 78.4867,
      areaSize: Number(areaSize),
      soilType: soilType || 'Loamy',
      irrigationMethod: irrigationMethod || 'Drip',
      primaryCrop: primaryCrop.trim(),
      establishedDate: establishedDate || new Date(),
      status: status || 'active',
    });

    await recordAudit({
      actor: req.user,
      action: 'FARM_CREATED',
      targetType: 'Farm',
      targetId: farm._id,
      details: `Registered farm "${farm.name}" (${farm.areaSize} acres, ${farm.primaryCrop})`,
    });

    return res.status(201).json({ farm });
  } catch (error) {
    return next(error);
  }
};

export const updateFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    if (req.user.role === 'farmer' && farm.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you can only modify your own farms' });
    }

    const fields = [
      'name',
      'location',
      'latitude',
      'longitude',
      'areaSize',
      'soilType',
      'irrigationMethod',
      'primaryCrop',
      'establishedDate',
      'status',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        farm[f] = f === 'areaSize' || f === 'latitude' || f === 'longitude' ? Number(req.body[f]) : req.body[f];
      }
    }
    await farm.save();
    return res.json({ farm });
  } catch (error) {
    return next(error);
  }
};

export const deleteFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    if (req.user.role === 'farmer' && farm.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you can only delete your own farms' });
    }

    await farm.deleteOne();
    await recordAudit({
      actor: req.user,
      action: 'FARM_DELETED',
      targetType: 'Farm',
      targetId: farm._id,
      details: `Deleted farm "${farm.name}"`,
    });

    return res.json({ message: 'Farm deleted successfully', id: farm._id });
  } catch (error) {
    return next(error);
  }
};

