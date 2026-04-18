import mongoose from 'mongoose';
import Hospital from './models/Hospital.js';
import User from './models/User.js';
import Ambulance from './models/Ambulance.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medirush';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Synchronizing Strategic Assets (India Strategic Command)...');

    // 1. Clear Data (Strategic Reset)
    await Hospital.deleteMany({});
    await Ambulance.deleteMany({});
    await User.deleteMany({}); // ADDED: Clear users to fix hashing issues
    
    // 2. Resolve Command Access (Admin)
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
        admin = await User.create({
            name: 'Cmdr. Sarah West',
            email: 'admin@medirush.io',
            password: 'password123',
            role: 'admin',
            phone: '9876543210'
        });
    }

    // 3. Seed Hospitals (Delhi Sector)
    const delhiHospitals = [
      {
        name: 'AIIMS Delhi Trauma Center',
        ownerId: admin._id,
        location: { type: 'Point', coordinates: [77.2100, 28.6100] },
        icuBeds: { total: 50, available: 12 }
      },
      {
        name: 'Safdarjung Hospital',
        ownerId: admin._id,
        location: { type: 'Point', coordinates: [77.2050, 28.6050] },
        icuBeds: { total: 40, available: 8 }
      }
    ];

    // 4. Seed Hospitals (Pune Sector)
    const puneHospitals = [
       {
         name: 'Ruby Hall Clinic',
         ownerId: admin._id,
         location: { type: 'Point', coordinates: [73.8743, 18.5303] },
         icuBeds: { total: 60, available: 15 }
       },
       {
         name: 'Jahangir Hospital',
         ownerId: admin._id,
         location: { type: 'Point', coordinates: [73.8765, 18.5332] },
         icuBeds: { total: 45, available: 10 }
       },
       {
         name: 'Deenanath Mangeshkar Hospital',
         ownerId: admin._id,
         location: { type: 'Point', coordinates: [73.8291, 18.5085] },
         icuBeds: { total: 80, available: 20 }
       },
       {
         name: 'Sahyadri Hospital (Deccan)',
         ownerId: admin._id,
         location: { type: 'Point', coordinates: [73.8400, 18.5144] },
         icuBeds: { total: 35, available: 5 }
       }
    ];
    
    await Hospital.insertMany([...delhiHospitals, ...puneHospitals]);

    // 5. Seed Users (All Roles)
    // - Driver Delhi
    let driverDelhi = await User.findOne({ email: 'mike@medirush.io' });
    if (!driverDelhi) {
        driverDelhi = await User.create({
            name: 'Officer Mike Ross',
            email: 'mike@medirush.io',
            password: 'password123',
            role: 'driver',
            phone: '9999999999'
        });
    }

    // - Driver Pune
    let driverPune = await User.findOne({ email: 'pune.unit@medirush.io' });
    if (!driverPune) {
        driverPune = await User.create({
            name: 'Officer Rahul Deshpande',
            email: 'pune.unit@medirush.io',
            password: 'password123',
            role: 'driver',
            phone: '8888888888'
        });
    }

    // - Hospital Controller (Pune)
    let hospitalUser = await User.findOne({ email: 'ruby.hall@medirush.io' });
    if (!hospitalUser) {
        hospitalUser = await User.create({
            name: 'Dr. Ruby Hall Controller',
            email: 'ruby.hall@medirush.io',
            password: 'password123',
            role: 'hospital',
            phone: '7777777777'
        });
    }

    // - Standard Patient
    let patient = await User.findOne({ email: 'user@medirush.io' });
    if (!patient) {
        patient = await User.create({
            name: 'John Doe',
            email: 'user@medirush.io',
            password: 'password123',
            role: 'patient',
            phone: '1112223333'
        });
    }

    // 6. Assign Units
    await Ambulance.create([
        {
            driverId: driverDelhi._id,
            plateNumber: 'DL-911-EMER',
            status: 'idle',
            currentLocation: { type: 'Point', coordinates: [77.2100, 28.6110] }
        },
        {
            driverId: driverPune._id,
            plateNumber: 'MH-12-EM-911',
            status: 'idle',
            currentLocation: { type: 'Point', coordinates: [73.8567, 18.5204] } // Central Pune
        }
    ]);

    console.log('Tactical Network Online (Multi-Sector Synchronization Complete).');
    console.log('Ambulance MH-12-EM-911 Ready for Pune Dispatch.');
    process.exit(0);
  } catch (err) {
    console.error('Tactical failure:', err);
    process.exit(1);
  }
};

seedData();
