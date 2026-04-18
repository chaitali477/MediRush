# 🛠️ Prototype Status: MediRush 2.0

This is a quick doc to show where we're at with the current build. It’s not a finished product yet, but the core "Emergency Loop" is working and testable.

---

## 1. Prototype Overview
Right now, the prototype handles the full flow from a user hitting an SOS button to a driver receiving the alert. The mapping engine is the most solid part—it actually tracks your real GPS location and shows specialized markers for the ambulance and the patient. 

---

## 2. Features Implemented

*   **SOS Trigger**: Works. Once you tap it, the app locks the screen and starts the Triage process. 
*   **Triage System**: We have a 3-step questionnaire. It’s dynamic, meaning it saves your "Pain Level" and "Medical Issue" and prepared them for the driver's HUD.
*   **Real-time Map**: This is functional. It uses the `Navigator.geolocation` API. We added a custom "Handshake" screen so the map doesn't look glitchy while it's still finding your satellites.
*   **Driver Dashboard**: A dark-mode tactical view. It can "Accept Missions" and shows a live route to the patient.
*   **Admin Panel**: A high-level overview. You can see the "Network Health" and a table of all active distress calls.

---

## 3. User Flow

1.  **Patient**: Clicks SOS -> Answers Triage -> Sees live map with ETA.
2.  **Driver**: Receives notification -> Clicks "Accept" -> Map updates with patient route.
3.  **Hospital**: Gets an "Inbound" alert (visible on the Hospital Dashboard).
4.  **Admin**: Monitors the status of the entire mission from the command center.

---

## 4. Screens / Modules

*   **The Hub (Patient)**: This is the main SOS screen. It has a pulsing health indicator and the map is the center of attention.
*   **Tactical HUD (Driver)**: Very high contrast. It’s designed so a driver can read it even if the phone is mounted on a shaky dashboard.
*   **Clinical Director View (Hospital)**: Focused on raw data. It shows the unit ID and the specific triage results (like "Chest Pain - Level 9").
*   **Global Command (Admin)**: A big-picture view. Mostly graphs and the India-Region mapblip.

---

## 5. What is Real vs Simulated

*   **✅ Real**: GPS tracking, Triage data handling, UI state transitions, and the mapping engine.
*   **⚠️ Simulated**: The "Ambulance Movement" is currently moving on a path we set relative to the user (since we didn't have two phones on us for every test), and the "Nearest Hospital" is picked from a pre-defined list in our database.

---

## 6. Challenges Faced

1.  **Map Jitter**: At first, the ambulance icon was jumping 50 feet every second because GPS data isn't perfect. We had to write a LERP function to smooth it out.
2.  **State Sync**: Trying to keep the "Active Tab" and the "SOS Status" in sync across the different dashboards was a headache, especially with Next.js hydration.
3.  **Leaflet & React**: Leaflet is a bit old-school, and getting it to play nice with React's component lifecycle took a lot of trial and error (mostly errors).

---

## 7. Future Improvements

*   **Real WebSockets**: Right now we're using some local state simulation for the "Link." We want to move to full Socket.io rooms for every emergency.
*   **Voice Integration**: Letting the patient talk to the driver directly from the map.
*   **Traffic Layer**: Integrating Google Traffic API so the ETA is actually realistic based on road conditions.

---

*Note: This is a hackathon prototype. It works best on Chrome with Type-S or High-Accuracy GPS enabled!*
