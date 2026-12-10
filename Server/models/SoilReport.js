import mongoose from 'mongoose';

const soilReportSchema = new mongoose.Schema(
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
      required: true,
      trim: true,
    },
    ph: { type: Number, required: true, min: 3.0, max: 10.5 },
    moisture: { type: Number, required: true, min: 0, max: 100 },
    nitrogen: { type: Number, required: true, min: 0, max: 300 },
    phosphorus: { type: Number, required: true, min: 0, max: 200 },
    potassium: { type: Number, required: true, min: 0, max: 300 },
    organicCarbon: { type: Number, default: 0.72, min: 0, max: 5 },
    soilHealthScore: { type: Number, required: true, min: 0, max: 100 },
    grade: {
      type: String,
      enum: ['Optimal', 'Good', 'Moderate', 'Deficient'],
      required: true,
    },
    fertilizerPlan: [
      {
        nutrient: String,
        status: String,
        dosageKgPerAcre: Number,
        productSuggestion: String,
        timing: String,
      },
    ],
    irrigationPlan: {
      schedule: String,
      litersPerAcre: Number,
      nextIrrigationHours: Number,
      weatherAdjustedNote: String,
      estimatedWaterSavingsPct: Number,
    },
    roiProjection: {
      estimatedYieldQuintals: Number,
      marketPricePerQuintal: Number,
      estimatedRevenue: Number,
      estimatedInputCost: Number,
      projectedNetProfit: Number,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    expertNote: {
      type: String,
      default: '',
    },
    testedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const SoilReport = mongoose.model('SoilReport', soilReportSchema);
export default SoilReport;

