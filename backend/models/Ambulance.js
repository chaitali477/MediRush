import mongoose from 'mongoose';

const ambulanceSchema = new mongoose.Schema({
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plateNumber: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['idle', 'on_the_way', 'patient_picked', 'reached_hospital'], 
    default: 'idle' 
  },
  currentLocation: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  assignedEmergency: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency', default: null },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', default: null }
}, { timestamps: true });

ambulanceSchema.index({ currentLocation: '2dsphere' });

const Ambulance = mongoose.model('Ambulance', ambulanceSchema);
export default Ambulance;
