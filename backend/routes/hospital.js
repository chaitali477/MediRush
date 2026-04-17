import express from 'express';
import Hospital from '../models/Hospital.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const hospitals = await Hospital.find();
  res.json(hospitals);
});

router.patch('/:id/beds', async (req, res) => {
  const { available } = req.body;
  const hospital = await Hospital.findByIdAndUpdate(req.params.id, { 'icuBeds.available': available }, { new: true });
  res.json(hospital);
});

export default router;
