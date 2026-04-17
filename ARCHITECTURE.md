# 🧬 MediRush 2.0 | System Architecture

MediRush 2.0 is architected for low-latency emergency orchestration, focusing on the safe and rapid transition from patient distress to hospital admission.

## 🏗️ Core Architecture Overview

The system follows a classic **MERN (MongoDB, Express, React, Node.js)** stack but with a heavy emphasis on client-side geospatial telemetry and real-time synchronization.

### 1. Geospatial Data Flow (Real-Time Mapping)
*   **Provider**: Leaflet.js with CartoDB Voyager tiles.
*   **Telemetry**: The `Navigator Geolocation API` watches positions with `enableHighAccuracy: true`.
*   **Stabilization**: Implements **Linear Interpolation (LERP)** to filter GPS noise.
    *   *Algorithm*: `pos = current + (target - current) * dampening_factor`
*   **Snap-Logic**: Initial coordinates use zero-filtering to prevent "drifting" from default locations, while subsequent movement uses the 40% smoothing filter.

### 2. Clinical Triage Logic
The triage system is a state-driven questionnaire implemented with **Framer Motion** for smooth transitions between clinical steps:
1.  **Severity Detection**: Categorizes patients (Critical, High, Moderate).
2.  **Telemetry Attachment**: Triage results are coupled with the GPS coordinate bundle before transmission to the driver.

### 3. Dynamic Dispatch Orchestration
*   **Node.js Backend**: Receives the emergency request and queries the MongoDB `hospitals` collection.
*   **Proximity Scoring**: (Planned) Haversine distance calculations to identify the nearest Trauma Center.
*   **ICU Locking**: When a driver accepts a mission, the hospital status reflects an "Incoming Trauma" state.

## 🛰️ Component Communication

- **Patient App**: Signal SOS -> Triage -> GPS Watcher.
- **Backend API**: Emergency Routing -> Database State -> Driver Broadcast.
- **Driver Portal**: Mission HUD -> Tactical Navigation -> Hospital Admission.

## 🔒 Security & Performance
*   **Client-Side Hydration Protection**: Map components are dynamically imported with `ssr: false` to prevent Leaflet/DOM mismatch errors.
*   **Safety Guards**: GPS health is monitored via a "Handshake Loader," preventing data flickering.
*   **Transitions**: Uses 3s Cubic-Bezier easing for all geospatial marker movements.
