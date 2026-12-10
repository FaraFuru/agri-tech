import CropGuide from '../models/CropGuide.js';
import recordAudit from '../utils/auditLogger.js';

export const getCropGuides = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: 'i' } },
        { scientificName: { $regex: req.query.q, $options: 'i' } },
        { season: { $regex: req.query.q, $options: 'i' } },
      ];
    }
    if (req.query.cropType && req.query.cropType !== 'All') {
      filter.cropType = req.query.cropType;
    }

    const guides = await CropGuide.find(filter).sort({ name: 1 });
    return res.json({ guides });
  } catch (error) {
    return next(error);
  }
};

export const getCropGuideById = async (req, res, next) => {
  try {
    const guide = await CropGuide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ message: 'Crop guide not found' });
    }
    return res.json({ guide });
  } catch (error) {
    return next(error);
  }
};

export const createCropGuide = async (req, res, next) => {
  try {
    const guide = await CropGuide.create(req.body);
    await recordAudit({
      actor: req.user,
      action: 'CROP_GUIDE_CREATED',
      targetType: 'CropGuide',
      targetId: guide._id,
      details: `Added crop guide: ${guide.name}`,
    });
    return res.status(201).json({ guide });
  } catch (error) {
    return next(error);
  }
};

export const updateCropGuide = async (req, res, next) => {
  try {
    const guide = await CropGuide.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!guide) {
      return res.status(404).json({ message: 'Crop guide not found' });
    }
    return res.json({ guide });
  } catch (error) {
    return next(error);
  }
};

export const deleteCropGuide = async (req, res, next) => {
  try {
    const guide = await CropGuide.findByIdAndDelete(req.params.id);
    if (!guide) {
      return res.status(404).json({ message: 'Crop guide not found' });
    }
    return res.json({ message: 'Crop guide deleted', id: guide._id });
  } catch (error) {
    return next(error);
  }
};

