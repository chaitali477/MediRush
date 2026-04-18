import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medirush';

const checkUsers = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    const users = await User.find({}, 'email role');
    console.log('--- USER AUDIT ---');
    users.forEach(u => console.log(`[${u.role.toUpperCase()}] ${u.email}`));
    console.log('Total:', users.length);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkUsers();
