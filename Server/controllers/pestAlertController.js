import PestAlert from '../models/PestAlert.js';
import recordAudit from '../utils/auditLogger.js';

export const getPestAlerts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.severity && req.query.severity !== 'all') filter.severity = req.query.severity;
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    if (req.query.crop) filter.cropAffected = { $regex: req.query.crop, $options: 'i' };

    const alerts = await PestAlert.find(filter)
      .populate('reportedBy', 'name role region')
      .populate('verifiedBy', 'name role specialization')
      .sort({ createdAt: -1 });
    return res.json({ alerts });
  } catch (error) {
    return next(error);
  }
};

export const createPestAlert = async (req, res, next) => {
  try {
    const { title, cropAffected, region, severity, symptoms, preventiveMeasures, recommendedTreatment } = req.body;
    if (!title || !cropAffected || !region || !symptoms) {
      return res.status(400).json({ message: 'Title, affected crop, region, and symptoms are required' });
    }

    const isAutoVerified = req.user.role === 'expert' || req.user.role === 'admin';
    const alert = await PestAlert.create({
      title: title.trim(),
      cropAffected: cropAffected.trim(),
      region: region.trim(),
      severity: severity || 'medium',
      symptoms: symptoms.trim(),
      preventiveMeasures: preventiveMeasures || 'Isolate affected plot margins and inspect adjacent rows daily.',
      recommendedTreatment: recommendedTreatment || 'Pending agronomist verification — avoid broad-spectrum spray until confirmed.',
      status: 'active',
      reportedBy: req.user._id,
      verifiedBy: isAutoVerified ? req.user._id : null,
    });

    await recordAudit({
      actor: req.user,
      action: 'PEST_ALERT_REPORTED',
      targetType: 'PestAlert',
      targetId: alert._id,
      details: `${alert.severity.toUpperCase()} pest alert "${alert.title}" for ${alert.cropAffected} in ${alert.region}`,
    });

    const populated = await PestAlert.findById(alert._id)
      .populate('reportedBy', 'name role region')
      .populate('verifiedBy', 'name role specialization');
    return res.status(201).json({ alert: populated });
  } catch (error) {
    return next(error);
  }
};

export const updatePestAlert = async (req, res, next) => {
  try {
    const alert = await PestAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Pest alert not found' });
    }

    const { severity, preventiveMeasures, recommendedTreatment, status } = req.body;
    if (severity) alert.severity = severity;
    if (preventiveMeasures !== undefined) alert.preventiveMeasures = preventiveMeasures;
    if (recommendedTreatment !== undefined) alert.recommendedTreatment = recommendedTreatment;
    if (status) alert.status = status;
    alert.verifiedBy = req.user._id;

    await alert.save();
    await recordAudit({
      actor: req.user,
      action: 'PEST_ALERT_VERIFIED',
      targetType: 'PestAlert',
      targetId: alert._id,
      details: `Alert "${alert.title}" updated to status=${alert.status} by ${req.user.name}`,
    });

    const populated = await PestAlert.findById(alert._id)
      .populate('reportedBy', 'name role region')
      .populate('verifiedBy', 'name role specialization');
    return res.json({ alert: populated });
  } catch (error) {
    return next(error);
  }
};

