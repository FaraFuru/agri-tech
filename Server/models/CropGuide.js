import mongoose from 'mongoose';

const cropGuideSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    scientificName: {
      type: String,
      required: true,
      trim: true,
    },
    cropType: {
      type: String,
      default: 'Cereal',
    },
    season: {
      type: String,
      required: true,
    },
    growthPeriod: {
      type: String,
      required: true,
    },
    sowingTime: {
      type: String,
      required: true,
    },
    harvestTime: {
      type: String,
      required: true,
    },
    climate: {
      type: String,
      required: true,
    },
    soilType: {
      type: String,
      required: true,
    },
    optimalPh: {
      min: { type: Number, default: 6.0 },
      max: { type: Number, default: 7.2 },
    },
    optimalMoisture: {
      min: { type: Number, default: 45 },
      max: { type: Number, default: 70 },
    },
    npkTarget: {
      n: { type: Number, default: 90 },
      p: { type: Number, default: 45 },
      k: { type: Number, default: 50 },
    },
    waterRequirementMm: {
      type: Number,
      default: 650,
    },
    recommendedPesticides: [{ type: String }],
    recommendedFertilizers: [{ type: String }],
    commonPests: [
      {
        name: String,
        symptoms: String,
        prevention: String,
        treatment: String,
      },
    ],
    marketPricePerQuintal: {
      type: Number,
      default: 2400,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const CropGuide = mongoose.model('CropGuide', cropGuideSchema);
export default CropGuide;

