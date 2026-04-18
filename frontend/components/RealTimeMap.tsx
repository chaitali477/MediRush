"use client";
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Recenter component with distance threshold and Auto-Fit capability
const RecenterMap = ({ lat, lng, target, hospital }: { lat: number, lng: number, target?: [number, number], hospital?: [number, number] }) => {
  const map = useMap();
  const [lastPos, setLastPos] = useState<[number, number]>([lat, lng]);

  useEffect(() => {
    // If we have multiple objectives, fit everything in view
    if (target && target[0] !== 0) {
        const bounds = L.latLngBounds([[lat, lng]]);
        bounds.extend(target);
        if (hospital) bounds.extend(hospital);
        map.fitBounds(bounds, { padding: [100, 100], animate: true });
    } else {
        const dist = Math.sqrt(Math.pow(lat - lastPos[0], 2) + Math.pow(lng - lastPos[1], 2));
        if (dist > 0.0001) { 
          map.panTo([lat, lng], { animate: true, duration: 2.0, easeLinearity: 0.25 });
          setLastPos([lat, lng]);
        }
    }
  }, [lat, lng, target, hospital, map]);
  return null;
};

interface RealTimeMapProps {
  userLocation: [number, number];       // [lat, lng] - Usually the Blue Dot (Self)
  targetLocation?: [number, number];     // [lat, lng] - Usually the Red Dot (Objective)
  hospitalLocation?: [number, number];   // [lat, lng] - Target Medical Facility
  patientLocation?: [number, number];    // [lat, lng] - Patient location for hospital view
  hospitals?: Array<{name: string, location: [number, number]}>;
  accuracy?: number;
  zoom?: number;
  mode?: 'patient' | 'driver' | 'hospital' | 'admin';
}

const RealTimeMap = ({ userLocation, targetLocation, hospitalLocation, patientLocation, hospitals = [], accuracy = 50, zoom = 15, mode = 'patient' }: RealTimeMapProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [icons, setIcons] = useState<any>(null);

  useEffect(() => {
    // Definitive markers for Tactical UI
    const PatientIcon = L.divIcon({
      html: `<div class="tactical-marker patient-target">
               <div class="ring"></div>
               <div class="core"></div>
               <div class="label">PATIENT</div>
             </div>`,
      className: 'clear-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const AmbulanceIcon = L.divIcon({
      html: `<div class="tactical-marker ambulance-unit">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5" fill="white"/><circle cx="18.5" cy="18.5" r="2.5" fill="white"/></svg>
               <div class="label">UNIT_911</div>
               <div class="siren"></div>
             </div>`,
      className: 'clear-marker',
      iconSize: [50, 50],
      iconAnchor: [25, 25],
    });

    const HospitalMarker = L.divIcon({
      html: `<div class="tactical-marker hospital-node">
               <div class="plus">+</div>
             </div>`,
      className: 'clear-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    const SelfIcon = L.divIcon({
      html: `<div class="tactical-marker self-dot">
               <div class="dot"></div>
               <div class="glow"></div>
             </div>`,
      className: 'clear-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    setIcons({ PatientIcon, AmbulanceIcon, HospitalMarker, SelfIcon });
    setIsMounted(true);
  }, []);

  if (!isMounted || !icons) return <div className="h-full w-full bg-slate-100 animate-pulse rounded-3xl" />;

  // Coordinate Validation - Ensure we don't crash on invalid data
  const isValidCoord = (c: any) => Array.isArray(c) && c.length === 2 && !isNaN(c[0]) && !isNaN(c[1]);
  if (!isValidCoord(userLocation)) return <div className="h-full w-full bg-red-50 flex items-center justify-center text-red-500 font-bold uppercase text-xs">Awaiting GPS Lock...</div>;

  return (
    <div style={{ height: '100%', width: '100%', minHeight: '500px' }} className="relative">
      <style>{`
        .clear-marker { background: none; border: none; }
        .tactical-marker { position: relative; display: flex; items-center; justify-content: center; transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
        .label { position: absolute; top: -15px; background: rgba(0,0,0,0.8); color: white; font-size: 7px; font-weight: 900; padding: 2px 6px; border-radius: 4px; white-space: nowrap; letter-spacing: 1px; }
        
        .self-dot .dot { width: 12px; height: 12px; background: #3b82f6; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px #3b82f6; }
        .self-dot .glow { position: absolute; inset: -4px; background: rgba(59, 130, 246, 0.2); border-radius: 50%; animation: ping 2s infinite; }

        .patient-target .core { width: 14px; height: 14px; background: #ef4444; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 15px #ef4444; }
        .patient-target .ring { position: absolute; inset: -8px; border: 1.5px dashed #ef4444; border-radius: 50%; animation: spin 10s linear infinite; }

        .ambulance-unit { background: #1e40af; border-radius: 12px; border: 2px solid white; box-shadow: 0 10px 25px rgba(30, 64, 175, 0.5); padding: 8px; }
        .ambulance-unit .siren { position: absolute; inset: -6px; border: 2px solid #3b82f6; border-radius: 16px; animation: siren-pulse 1s infinite alternate; }

        .hospital-node { background: white; border: 2px solid #3b82f6; border-radius: 8px; font-weight: 900; color: #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
        
        .tactical-path-blue { animation: dash-pulse 2s linear infinite; filter: drop-shadow(0 0 5px #3b82f6); }
        .tactical-path-green { animation: dash-pulse 2s linear infinite reverse; filter: drop-shadow(0 0 5px #22c55e); }
        
        @keyframes dash-pulse {
          to { stroke-dashoffset: -32; }
        }

        @keyframes siren-pulse { from { opacity: 0.2; transform: scale(0.95); } to { opacity: 0.8; transform: scale(1.1); } }
      `}</style>
      <MapContainer 
        center={userLocation} 
        zoom={zoom} 
        scrollWheelZoom={true} 
        zoomControl={false}
        className="h-full w-full rounded-3xl z-0"
      >
        <TileLayer
          attribution='&copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <Circle center={userLocation} radius={accuracy} pathOptions={{ color: '#3b82f6', fillOpacity: 0.05, weight: 1 }} />

        {/* Trajectory Polyline: User -> Patient (Blue Pulse) */}
        {isValidCoord(targetLocation) && (
          <Polyline 
            positions={[userLocation, targetLocation as [number, number]]} 
            pathOptions={{ 
              color: '#3b82f6', 
              weight: 5, 
              dashArray: '12, 20', 
              opacity: 1,
              className: 'tactical-path-blue'
            }} 
          />
        )}

        {/* Tactical Vector: Patient -> Hospital (Green Pulse) */}
        {isValidCoord(targetLocation) && isValidCoord(hospitalLocation) && (
          <Polyline 
            positions={[targetLocation as [number, number], hospitalLocation as [number, number]]} 
            pathOptions={{ 
              color: '#22c55e', 
              weight: 5, 
              dashArray: '12, 20', 
              opacity: 1,
              className: 'tactical-path-green'
            }} 
          />
        )}

        {/* Hospital Markers */}
        {hospitals.map((h, i) => (
          isValidCoord(h.location) && (
            <Marker key={i} position={h.location} icon={icons.HospitalMarker}>
              <Popup><div className="font-black text-xs uppercase">{h.name}</div></Popup>
            </Marker>
          )
        ))}

        {/* Explicit Mission Hospital Marker (Objective) */}
        {isValidCoord(hospitalLocation) && (
          <Marker position={hospitalLocation as [number, number]} icon={icons.HospitalMarker}>
             <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg z-[2000]">
                DESTINATION: {mode === 'driver' ? 'DESIG_UNIT' : 'ALLOCATED'}
             </div>
             <Popup><div className="font-black text-xs uppercase">Assigned Facility Node</div></Popup>
          </Marker>
        )}

        {/* Target Marker: Patient or Ambulance */}
        {isValidCoord(targetLocation) && (
          <Marker position={targetLocation as [number, number]} icon={mode === 'driver' ? icons.PatientIcon : icons.AmbulanceIcon}>
             <Popup><div className="font-bold text-[10px] uppercase">Rescue Link Objective</div></Popup>
          </Marker>
        )}

        {/* Self Marker */}
        <Marker position={userLocation} icon={icons.SelfIcon} zIndexOffset={1000}>
           <Popup><div className="font-bold text-[10px] uppercase">My Terminal Access Point</div></Popup>
        </Marker>

        <RecenterMap lat={userLocation[0]} lng={userLocation[1]} target={targetLocation} hospital={hospitalLocation} />
      </MapContainer>
    </div>
  );
};

export default RealTimeMap;
