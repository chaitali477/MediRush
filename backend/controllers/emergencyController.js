import Emergency from '../models/Emergency.js';
import Ambulance from '../models/Ambulance.js';
import { findNearestAmbulance, findBestHospital } from '../services/dispatchService.js';

export const createEmergency = async (req, res) => {
  try {
    const { coordinates, type, patientId, contactNumber } = req.body;
    
    // 1. Create Emergency record
    const emergency = await Emergency.create({
      location: { type: 'Point', coordinates },
      type,
      patientId,
      contactNumber,
      status: 'PENDING'
    });

    // 2. Find nearest ambulance
    const ambulance = await findNearestAmbulance(coordinates);
    
    if (ambulance) {
      ambulance.status = 'on_the_way';
      ambulance.assignedEmergency = emergency._id;
      await ambulance.save();
      
      emergency.ambulanceId = ambulance._id;
      emergency.status = 'ACCEPTED';
      
      // 3. Find best hospital
      const hospital = await findBestHospital(coordinates);
      if (hospital) {
        emergency.hospitalId = hospital._id;
      }
      
      await emergency.save();

      // Notify via socket
      const io = req.app.get('io');
      io.emit('new_emergency', { emergency, ambulance, hospital });
      io.to(ambulance.driverId.toString()).emit('emergency_assigned', { emergency, hospital });
      
      res.status(201).json({ emergency, ambulance, hospital });
    } else {
      res.status(200).json({ 
        message: 'No ambulance available near your location. Emergency logged.',
        emergency 
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getEmergencies = async (req, res) => {
  try {
    const emergencies = await Emergency.find().populate('ambulanceId hospitalId patientId').sort('-createdAt');
    res.json(emergencies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEmergencyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const emergency = await Emergency.findByIdAndUpdate(id, { status }, { new: true });
    
    const io = req.app.get('io');
    io.emit('emergency_updated', emergency);
    
    res.json(emergency);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
