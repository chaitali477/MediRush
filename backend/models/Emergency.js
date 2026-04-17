import mongoose from 'mongoose';

const emergencySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  type: { type: String, default: 'General' }, // Trauma, Cardiac, etc.
  status: { 
    type: String, 
    enum: ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'], 
    default: 'PENDING' 
  },
  ambulanceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ambulance' },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  priority: { type: String, enum: ['LOW', 'MED', 'HIGH', 'CRITICAL'], default: 'HIGH' },
  eta: { type: Number }, // in minutes
  contactNumber: { type: String }
}, { timestamps: true });

emergencySchema.index({ location: '2dsphere' });

const Emergency = mongoose.model('Emergency', emergencySchema);
export default Emergency;
