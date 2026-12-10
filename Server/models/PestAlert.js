import mongoose from 'mongoose';

const pestAlertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Alert title is required'],
      trim: true,
    },
    cropAffected: {
      type: String,
      required: [true, 'Affected crop is required'],
      trim: true,
    },
    region: {
      type: String,
      required: [true, 'Region is required'],
      trim: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    symptoms: {
      type: String,
      required: [true, 'Observed symptoms are required'],
    },
    preventiveMeasures: {
      type: String,
      default: '',
    },
    recommendedTreatment: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'monitoring', 'resolved'],
      default: 'active',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

const PestAlert = mongoose.model('PestAlert', pestAlertSchema);
export default PestAlert;

