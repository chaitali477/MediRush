import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  icuBeds: {
    total: { type: Number, default: 20 },
    available: { type: Number, default: 20 }
  },
  ventilators: {
    total: { type: Number, default: 10 },
    available: { type: Number, default: 10 }
  },
  bloodGroups: {
    'O+': { type: Number, default: 10 },
    'A-': { type: Number, default: 5 },
    'B+': { type: Number, default: 8 },
    'AB-': { type: Number, default: 2 }
  },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  healthIndex: { type: Number, default: 100 }
}, { timestamps: true });

hospitalSchema.index({ location: '2dsphere' });

const Hospital = mongoose.model('Hospital', hospitalSchema);
export default Hospital;
