import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import emergencyRoutes from './routes/emergency.js';
import hospitalRoutes from './routes/hospital.js';
import ambulanceRoutes from './routes/ambulance.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Adjust for production
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/ambulances', ambulanceRoutes);

// Socket logic
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on('update_location', (data) => {
    // data: { emergencyId, ambulanceId, location: [lat, lng] }
    if (data.emergencyId) {
      socket.to(data.emergencyId).emit('ambulance_location_update', data);
    }
    io.emit('location_updated', data);
  });

  socket.on('patient_location_update', (data) => {
    // data: { emergencyId, location: [lat, lng] }
    if (data.emergencyId) {
      socket.to(data.emergencyId).emit('patient_location_broadcast', data);
    }
  });

  socket.on('initial_sos_alert', (data) => {
    // Global broadcast for early warning
    socket.broadcast.emit('incoming_sos_signal', data);
    console.log('Incoming Tactical Signal Detected from Patient');
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Pass io to routes if needed
app.set('io', io);

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medirush';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
