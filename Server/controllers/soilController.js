import CropGuide from '../models/CropGuide.js';
import Farm from '../models/Farm.js';
import SoilReport from '../models/SoilReport.js';
import { evaluateSoilAndCrop } from '../utils/agroEngine.js';
import recordAudit from '../utils/auditLogger.js';

export const getSoilReports = async (req, res, next) => {
  try {
    const filter = req.user.role === 'farmer' ? { farmer: req.user._id } : {};
    if (req.query.farmId) filter.farm = req.query.farmId;

    const reports = await SoilReport.find(filter)
      .populate('farm', 'name location areaSize soilType irrigationMethod')
      .populate('farmer', 'name email region')
      .populate('reviewedBy', 'name role specialization')
      .sort({ testedAt: -1, createdAt: -1 });

    return res.json({ reports });
  } catch (error) {
    return next(error);
  }
};

export const createSoilReport = async (req, res, next) => {
  try {
    const {
      farm,
      cropName,
      ph,
      moisture,
      nitrogen,
      phosphorus,
      potassium,
      organicCarbon,
      precipitationMm,
      temperature,
      humidity,
    } = req.body;

    if (!farm || !cropName || ph === undefined || moisture === undefined || nitrogen === undefined || phosphorus === undefined || potassium === undefined) {
      return res.status(400).json({
        message: 'Farm, crop name, pH, moisture, and N-P-K readings are required',
      });
    }

    const targetFarm = await Farm.findById(farm);
    if (!targetFarm) {
      return res.status(404).json({ message: 'Selected farm not found' });
    }
    if (req.user.role === 'farmer' && targetFarm.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: cannot submit soil tests for another user’s farm' });
    }

    const guide = await CropGuide.findOne({
      name: { $regex: `^${cropName.trim()}$`, $options: 'i' },
    });

    const evaluation = evaluateSoilAndCrop({
      ph: Number(ph),
      moisture: Number(moisture),
      nitrogen: Number(nitrogen),
      phosphorus: Number(phosphorus),
      potassium: Number(potassium),
      organicCarbon: Number(organicCarbon || 0.72),
      areaSize: targetFarm.areaSize,
      cropGuide: guide,
      weather: {
        precipitationMm: Number(precipitationMm || 0),
        temperature: Number(temperature || 29),
        humidity: Number(humidity || 55),
      },
    });

    const report = await SoilReport.create({
      farmer: targetFarm.owner,
      farm: targetFarm._id,
      cropName: cropName.trim(),
      ph: Number(ph),
      moisture: Number(moisture),
      nitrogen: Number(nitrogen),
      phosphorus: Number(phosphorus),
      potassium: Number(potassium),
      organicCarbon: Number(organicCarbon || 0.72),
      soilHealthScore: evaluation.soilHealthScore,
      grade: evaluation.grade,
      fertilizerPlan: evaluation.fertilizerPlan,
      irrigationPlan: evaluation.irrigationPlan,
      roiProjection: evaluation.roiProjection,
    });

    await recordAudit({
      actor: req.user,
      action: 'SOIL_ANALYSIS_RUN',
      targetType: 'SoilReport',
      targetId: report._id,
      details: `Soil Health Index ${report.soilHealthScore}/100 (${report.grade}) computed for ${targetFarm.name} (${report.cropName})`,
    });

    const populated = await SoilReport.findById(report._id)
      .populate('farm', 'name location areaSize soilType irrigationMethod')
      .populate('farmer', 'name email region');

    return res.status(201).json({ report: populated });
  } catch (error) {
    return next(error);
  }
};

export const reviewSoilReport = async (req, res, next) => {
  try {
    const { expertNote } = req.body;
    if (!expertNote || !expertNote.trim()) {
      return res.status(400).json({ message: 'Agronomic review note is required' });
    }

    const report = await SoilReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Soil report not found' });
    }

    report.reviewedBy = req.user._id;
    report.expertNote = expertNote.trim();
    await report.save();

    await recordAudit({
      actor: req.user,
      action: 'SOIL_REPORT_REVIEWED',
      targetType: 'SoilReport',
      targetId: report._id,
      details: `Expert review added by ${req.user.name}`,
    });

    const populated = await SoilReport.findById(report._id)
      .populate('farm', 'name location areaSize soilType irrigationMethod')
      .populate('farmer', 'name email region')
      .populate('reviewedBy', 'name role specialization');

    return res.json({ report: populated });
  } catch (error) {
    return next(error);
  }
};

