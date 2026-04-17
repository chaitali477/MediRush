import Ambulance from '../models/Ambulance.js';
import Hospital from '../models/Hospital.js';

export const findNearestAmbulance = async (coordinates) => {
  return await Ambulance.findOne({
    status: 'idle',
    currentLocation: {
      $near: {
        $geometry: { type: 'Point', coordinates: coordinates },
        $maxDistance: 10000 // 10km
      }
    }
  });
};

export const findBestHospital = async (coordinates) => {
  // Simple scoring: distance weight + availability
  const hospitals = await Hospital.find({
    'icuBeds.available': { $gt: 0 },
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: coordinates },
        $maxDistance: 20000 // 20km
      }
    }
  }).limit(5);

  if (hospitals.length === 0) return null;

  // Scoring logic
  const scoredHospitals = hospitals.map(h => {
    // Haversine distance is implicit in $near, but we could refine
    const availabilityScore = h.icuBeds.available * 10;
    return { ...h._doc, score: availabilityScore };
  });

  return scoredHospitals.sort((a, b) => b.score - a.score)[0];
};

export function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
