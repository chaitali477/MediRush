import mongoose from 'mongoose';
import User from './models/User.js';
import Hospital from './models/Hospital.js';
import Ambulance from './models/Ambulance.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = 'mongodb://localhost:27017/medirush';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB for seeding...');

    // Clear existing
    await User.deleteMany({});
    await Hospital.deleteMany({});
    await Ambulance.deleteMany({});

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@medirush.com',
      password: 'password123',
      role: 'admin',
      phone: '1234567890'
    });

    // Create Hospitals
    const h1 = await Hospital.create({
      name: 'St. Jude Medical',
      ownerId: admin._id,
      location: { type: 'Point', coordinates: [72.8777, 19.0760] },
      icuBeds: { total: 20, available: 15 },
      ventilators: { total: 10, available: 5 }
    });

    const h2 = await Hospital.create({
      name: 'City General',
      ownerId: admin._id,
      location: { type: 'Point', coordinates: [72.9000, 19.1000] },
      icuBeds: { total: 50, available: 5 },
      ventilators: { total: 20, available: 2 }
    });

    // Create Drivers/Ambulances
    const d1 = await User.create({
      name: 'Driver Mike',
      email: 'mike@medirush.com',
      password: 'password123',
      role: 'driver',
      phone: '9876543210'
    });

    await Ambulance.create({
      driverId: d1._id,
      plateNumber: 'AMB-911',
      status: 'idle',
      currentLocation: { type: 'Point', coordinates: [72.8800, 19.0800] }
    });

    console.log('Seed completed successfully');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
