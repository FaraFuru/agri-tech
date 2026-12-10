import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Farm name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Farm location is required'],
      trim: true,
    },
    latitude: {
      type: Number,
      default: 17.385,
    },
    longitude: {
      type: Number,
      default: 78.4867,
    },
    areaSize: {
      type: Number,
      required: [true, 'Area size (acres) is required'],
      min: [0.1, 'Area size must be at least 0.1 acres'],
    },
    soilType: {
      type: String,
      enum: ['Loamy', 'Clay', 'Sandy', 'Silt', 'Alluvial', 'Black Cotton'],
      default: 'Loamy',
    },
    irrigationMethod: {
      type: String,
      enum: ['Drip', 'Sprinkler', 'Flood', 'Rainfed', 'Subsurface'],
      default: 'Drip',
    },
    primaryCrop: {
      type: String,
      required: [true, 'Primary crop type is required'],
      trim: true,
    },
    establishedDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'fallow', 'harvested'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const Farm = mongoose.model('Farm', farmSchema);
export default Farm;

