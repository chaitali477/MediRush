# 🏗️ System Architecture: MediRush 2.0

This document explains the technical "innards" of MediRush 2.0. Instead of just listing features, I’ve broken down how the parts actually talk to each other and why I chose specific tools.

---

## 1. System Overview
MediRush is basically a three-way coordination system. It takes a patient’s emergency signal, turns it into a data packet with their medical state, and hands it off to a responder. 

The main goal was to make sure that the location you see on your screen actually matches where the ambulance is in the real world. In a lot of open-source maps, the markers "jump" around every time a GPS update comes in. We fixed that by adding a math layer to smooth out the movement.

---

## 2. Architecture Breakdown

### Frontend (Next.js / React)
The frontend is split into **Role-Based Dashboards**. Since an Admin, a Driver, and a Patient need completely different tools, I kept their logic separate. I used **Next.js** primarily for the routing, but everything interactive is handled on the client side because we need direct access to the browser's Geolocation API and Socket.io.

### Backend (Node.js / Express)
The server acts as the "Air Traffic Controller." It doesn't do a lot of heavy number crunching; instead, it mostly routes messages. When an SOS comes in, the backend finds the right responder and pushes the data to them. It’s built on **Express** because it’s fast enough for this kind of event-driven flow.

### Database (MongoDB)
I chose **MongoDB** because hospital and ambulance data can be a bit messy and unstructured. One hospital might have 10 ICUs, another might just be a small clinic. A NoSQL database lets us store these as flexible documents without fighting with strict table schemas.

### Real-time Layer (Socket.io)
HTTP (standard web requests) is too slow for tracking an ambulance. By the time the patient asks "where are they?", the driver has already moved 100 meters. **Socket.io** keeps a constant pipe open between the user and the driver so coordinates update instantly.

---

## 3. Data Flow (Step-by-Step)

1.  **Patient SOS**: The user taps SOS. The app immediately waits for a "High-Accuracy" GPS lock.
2.  **Triage**: The user answers 3 quick questions. This metadata is bundled with their coordinates.
3.  **Backend Dispatch**: The data is sent to the Node server. The server looks at the coordinates and identifies the nearest hospital/driver.
4.  **Driver HUD**: The driver's tablet or phone gets a "Mission Alert." They see the patient's condition and the fastest route.
5.  **Hospital & Admin Sync**: Once the driver accepts, the hospital is notified of an "Inbound Trauma." The Admin sees a new active blip on their global map.

---

## 4. Key Technical Decisions

### 📍 Why LERP (Linear Interpolation)?
GPS data is noisy. One second it says you're here, the next second it says you’re 5 meters to the left. If we just mapped those raw points, the icon would vibrate on the screen. **LERP** calculates the path between Point A and Point B and glides the icon across it. It makes the system feel trustworthy.

### 🗺️ Why Leaflet?
Google Maps is great but expensive and heavy. **Leaflet** is lightweight and allowed me to use **CartoDB Voyager** tiles, which give the project that dark, tactical "Command Center" look. It’s also very easy to customize with React.

### ⚡ Why Socket.io?
We needed a "push" system. If a driver cancels or hits traffic, the patient needs to know *now*, not when their phone refreshes. WebSockets were the only realistic way to handle this real-time sync.

---

## 5. Scalability Thoughts
Technically, this could scale by using **Geohashing**. Right now, the server checks all ambulances. In a real city with 10,000 ambulances, we’d only want to ping the ones in a 5km radius. Also, moving the LERP logic to the server could help if we wanted to record the "tail" or history of the route for legal reasons.

---

## 6. Limitations
*   **Battery Drain**: Keeping the GPS on "High Accuracy" is a power hog. In a real scenario, this would drain a phone quickly.
*   **Network Deadzones**: If the driver enters a tunnel or a basement, the Socket connection drops. I haven't implemented a "Reconnect and Sync" logic for those 5-10 second gaps yet.
*   **Simulated Backend**: For now, the "Nearest Hospital" logic uses fixed distances from a seed file rather than a live traffic API.

---

> One challenge I faced while building this was the "Hydration Error" with the map. Leaflet tries to grab the `window` object before Next.js is done rendering, which kept crashing the site. I had to learn how to use `dynamic` imports with `ssr: false` to force the map to wait its turn.

*Documentation by: Chaitali (MediRush Dev Team)*
