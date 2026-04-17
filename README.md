# 🚑 MediRush | Next-Gen Emergency Response System

MediRush is a high-performance, real-time emergency healthcare platform designed to bridge the gap between distress and dispatch. Built with a "Mission Control" aesthetic, it provides tactical precision for patients, drivers, and hospitals.

## ✨ High-Fidelity Features

*   **🛰️ Real-Time Tactical Mapping**: Leaflet-based live tracking with GPS smoothing (LERP) and satellite handshake logic for millisecond-accurate positioning.
*   **🩺 Clinical Triage Engine**: A 3-step automated questionnaire assessing patient severity (Pain Scale, Consciousness, Condition) to prioritize critical cases.
*   **📡 Dynamic Dispatch Orchestration**: Real-world coordinate synchronization between dispatch units and patients.
*   **⚡ Modern Tactical HUD**: Glassmorphic UI optimized for split-second decision making in emergency scenarios.

---

## 🚦 Quick Start Guide

### 📋 Prerequisites
- **Node.js**: Version 18+
- **MongoDB**: Ensure local service is running on port 27017

### 🛠️ 1. Install Dependencies
```powershell
# Root dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..

# Frontend dependencies
cd frontend
npm install
cd ..
```

### 🗄️ 2. Database Seeding
At the root of `medicalrush`, run:
```powershell
node backend/seed.js
```

### 🏃 3. Run the App
**Terminal 1 (Backend):**
```powershell
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```

---

## 🧬 Project Architecture
For a deep dive into the geospatial engine and clinical logic, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## 🔑 Demo Access
- **Admin**: `admin@medirush.com` / `password123`
- **Driver**: `mike@medirush.com` / `password123`
- **Patient**: Open Access via Dashboard

---
*Built for speed. Optimized for life.*
