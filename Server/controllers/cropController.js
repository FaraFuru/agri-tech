import Crop from '../models/Crop.js';
import Farm from '../models/Farm.js';
import recordAudit from '../utils/auditLogger.js';

export const getCrops = async (req, res, next) => {
  try {
    const filter = req.user.role === 'farmer' ? { farmer: req.user._id } : {};
    if (req.query.farmId) filter.farm = req.query.farmId;
    if (req.query.stage) filter.growthStage = req.query.stage;

    const crops = await Crop.find(filter)
      .populate('farm', 'name location areaSize irrigationMethod')
      .populate('farmer', 'name email region')
      .sort({ createdAt: -1 });
    return res.json({ crops });
  } catch (error) {
    return next(error);
  }
};

export const createCrop = async (req, res, next) => {
  try {
    const {
      farm,
      cropName,
      variety,
      cropType,
      quantity,
      unit,
      growthStage,
      healthStatus,
      plantedDate,
      estimatedHarvestDate,
      expectedYieldKg,
    } = req.body;

    if (!farm || !cropName || !variety || !quantity || !plantedDate || !estimatedHarvestDate) {
      return res.status(400).json({
        message: 'Farm, crop name, variety, quantity, planted date, and estimated harvest date are required',
      });
    }

    const targetFarm = await Farm.findById(farm);
    if (!targetFarm) {
      return res.status(404).json({ message: 'Selected farm does not exist' });
    }
    if (req.user.role === 'farmer' && targetFarm.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: cannot add crops to another farmer’s farm' });
    }

    const crop = await Crop.create({
      farmer: targetFarm.owner,
      farm: targetFarm._id,
      cropName: cropName.trim(),
      variety: variety.trim(),
      cropType: cropType || 'Cereal',
      quantity: Number(quantity),
      unit: unit || 'acres',
      growthStage: growthStage || 'Sowing',
      healthStatus: healthStatus || 'Healthy',
      plantedDate,
      estimatedHarvestDate,
      expectedYieldKg: Number(expectedYieldKg || Number(quantity) * 1800),
    });

    const populated = await crop.populate('farm', 'name location areaSize irrigationMethod');
    return res.status(201).json({ crop: populated });
  } catch (error) {
    return next(error);
  }
};

export const updateCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) {
      return res.status(404).json({ message: 'Crop record not found' });
    }
    if (req.user.role === 'farmer' && crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you can only modify your own crops' });
    }

    const fields = [
      'cropName',
      'variety',
      'cropType',
      'quantity',
      'unit',
      'growthStage',
      'healthStatus',
      'plantedDate',
      'estimatedHarvestDate',
      'expectedYieldKg',
      'actualYieldKg',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        crop[f] = ['quantity', 'expectedYieldKg', 'actualYieldKg'].includes(f)
          ? Number(req.body[f])
          : req.body[f];
      }
    }
    await crop.save();
    const populated = await crop.populate('farm', 'name location areaSize irrigationMethod');
    return res.json({ crop: populated });
  } catch (error) {
    return next(error);
  }
};

export const addCropTreatment = async (req, res, next) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) {
      return res.status(404).json({ message: 'Crop record not found' });
    }
    if (req.user.role === 'farmer' && crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you can only log treatments for your own crops' });
    }

    const { type, product, dosage, notes, date } = req.body;
    if (!product) {
      return res.status(400).json({ message: 'Treatment product/activity name is required' });
    }

    crop.treatmentsApplied.unshift({
      date: date || new Date(),
      type: type || 'Fertilizer',
      product: product.trim(),
      dosage: dosage || '',
      notes: notes || '',
    });

    await crop.save();
    await recordAudit({
      actor: req.user,
      action: 'CROP_TREATMENT_LOGGED',
      targetType: 'Crop',
      targetId: crop._id,
      details: `Logged ${type || 'Fertilizer'} treatment (${product}) on ${crop.cropName}`,
    });

    const populated = await crop.populate('farm', 'name location areaSize irrigationMethod');
    return res.status(201).json({ crop: populated });
  } catch (error) {
    return next(error);
  }
};

export const deleteCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) {
      return res.status(404).json({ message: 'Crop record not found' });
    }
    if (req.user.role === 'farmer' && crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you can only delete your own crops' });
    }

    await crop.deleteOne();
    return res.json({ message: 'Crop deleted successfully', id: crop._id });
  } catch (error) {
    return next(error);
  }
};

