import mongoose from 'mongoose';

const treatmentSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    type: {
      type: String,
      enum: ['Fertilizer', 'Pesticide', 'Irrigation', 'Soil Amendment', 'Inspection'],
      default: 'Fertilizer',
    },
    product: { type: String, required: true, trim: true },
    dosage: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: true }
);

const cropSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    variety: {
      type: String,
      required: [true, 'Crop variety is required'],
      trim: true,
    },
    cropType: {
      type: String,
      enum: ['Cereal', 'Vegetable', 'Pulse', 'Oilseed', 'Cash Crop', 'Fruit'],
      default: 'Cereal',
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity / acreage is required'],
      min: [0.1, 'Quantity must be positive'],
    },
    unit: {
      type: String,
      enum: ['acres', 'kg', 'quintals'],
      default: 'acres',
    },
    growthStage: {
      type: String,
      enum: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturation', 'Harvested'],
      default: 'Vegetative',
    },
    healthStatus: {
      type: String,
      enum: ['Healthy', 'At Risk', 'Pest Alert', 'Water Stress'],
      default: 'Healthy',
    },
    plantedDate: {
      type: Date,
      required: [true, 'Planted date is required'],
    },
    estimatedHarvestDate: {
      type: Date,
      required: [true, 'Estimated harvest date is required'],
    },
    expectedYieldKg: {
      type: Number,
      default: 2400,
      min: 0,
    },
    actualYieldKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    treatmentsApplied: [treatmentSchema],
  },
  { timestamps: true }
);

const Crop = mongoose.model('Crop', cropSchema);
export default Crop;

