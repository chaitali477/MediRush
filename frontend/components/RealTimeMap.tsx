"use client";
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Recenter component with distance threshold to prevent jumping
const RecenterMap = ({ lat, lng }: { lat: number, lng: number }) => {
  const map = useMap();
  const [lastPos, setLastPos] = useState<[number, number]>([lat, lng]);

  useEffect(() => {
    // Calculate simple squared distance to check if movement is significant (> ~5-10 meters)
    // 0.0001 degrees is roughly 11 meters
    const dist = Math.sqrt(Math.pow(lat - lastPos[0], 2) + Math.pow(lng - lastPos[1], 2));
    
    if (dist > 0.00008) { // Only recenter if moved significantly
      map.flyTo([lat, lng], map.getZoom(), {
        animate: true,
        duration: 2.5, // Slower, smoother transition
        easeLinearity: 0.1
      });
      setLastPos([lat, lng]);
    }
  }, [lat, lng, map, lastPos]);
  return null;
};

interface RealTimeMapProps {
  userLocation: [number, number];
  ambulanceLocation?: [number, number];
  accuracy?: number;
  zoom?: number;
}

const RealTimeMap = ({ userLocation, ambulanceLocation, accuracy = 50, zoom = 15 }: RealTimeMapProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [icons, setIcons] = useState<any>(null);

  useEffect(() => {
    // Only run on client
    const DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      className: 'smooth-marker'
    });

    const AmbulanceIcon = L.divIcon({
      html: `<div class="ambulance-marker active">
               <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-4.13-1.376A2 2 0 0 0 16 11.315V18Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
               <div class="pulse"></div>
             </div>`,
      className: 'smooth-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const UserIcon = L.divIcon({
      html: `<div class="user-marker">
               <div class="core"></div>
               <div class="ring"></div>
             </div>`,
      className: 'smooth-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    setIcons({ DefaultIcon, AmbulanceIcon, UserIcon });
    setIsMounted(true);
  }, []);

  if (!isMounted || !icons) return <div className="h-full w-full bg-slate-100 animate-pulse rounded-3xl" />;

  return (
    <div className="h-full w-full relative">
      <style>{`
        .smooth-marker {
          transition: transform 3s cubic-bezier(0.1, 0, 0.3, 1);
        }
        .ambulance-marker {
          background: #ef4444;
          color: white;
          border: 3px solid white;
          border-radius: 12px;
          padding: 8px;
          box-shadow: 0 10px 20px rgba(239, 68, 68, 0.4);
          position: relative;
        }
        .ambulance-marker.active .pulse {
          position: absolute;
          inset: -10px;
          border: 2px solid #ef4444;
          border-radius: 16px;
          animation: marker-pulse 2s infinite;
        }
        @keyframes marker-pulse {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .user-marker {
          position: relative;
        }
        .user-marker .core {
          width: 14px;
          height: 14px;
          background: #3b82f6;
          border: 2px solid white;
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 2;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
        }
        .user-marker .ring {
          width: 30px;
          height: 30px;
          background: rgba(59, 130, 246, 0.2);
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: user-ring 2s infinite;
        }
        @keyframes user-ring {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
        }
      `}</style>
      <MapContainer 
        center={userLocation} 
        zoom={zoom} 
        scrollWheelZoom={true} 
        className="h-full w-full rounded-3xl z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Accuracy Circle */}
        <Circle center={userLocation} radius={accuracy} pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.1, weight: 1 }} />

        {/* Tactical Route Line */}
        {ambulanceLocation && (
          <Polyline 
            positions={[userLocation, ambulanceLocation]} 
            pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.6, dashArray: '10, 10', lineJoin: 'round' }} 
          />
        )}

        {/* User Marker */}
        <Marker position={userLocation} icon={icons.UserIcon}>
          <Popup>Current Location</Popup>
        </Marker>

        {/* Ambulance Marker */}
        {ambulanceLocation && (
          <Marker position={ambulanceLocation} icon={icons.AmbulanceIcon}>
            <Popup>Medical Unit #911</Popup>
          </Marker>
        )}

        <RecenterMap lat={userLocation[0]} lng={userLocation[1]} />
      </MapContainer>
    </div>
  );
};

export default RealTimeMap;
