import express from 'express';
import Ambulance from '../models/Ambulance.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const ambulances = await Ambulance.find();
  res.json(ambulances);
});

router.patch('/:id/location', async (req, res) => {
  const { coordinates } = req.body;
  const ambulance = await Ambulance.findByIdAndUpdate(req.params.id, { currentLocation: { type: 'Point', coordinates } }, { new: true });
  res.json(ambulance);
});

export default router;
