"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Activity, Bell, Settings, Navigation, Power, LogOut } from 'lucide-react';
import api from '@/lib/api';
import dynamic from 'next/dynamic';
import { socket } from '@/lib/socket';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

const RealTimeMap = dynamic(() => import('@/components/RealTimeMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse rounded-[48px]" />
});

const PatientDashboard = () => {
  const router = useRouter();
  const { user: formData, logout } = useAuth();
  const searchParams = useSearchParams();
  const autoSos = searchParams.get('auto_sos') === 'true';
  const [sosActive, setSosActive] = useState(false);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [triageStep, setTriageStep] = useState(1);
  const [triageData, setTriageData] = useState<any>({});
  const [trackingActive, setTrackingActive] = useState(false);
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [accuracy, setAccuracy] = useState(50);
  const [gpsStatus, setGpsStatus] = useState<'Searching' | 'Acquired' | 'Error'>('Searching');
  const [hasInitialLock, setHasInitialLock] = useState(false);
  const [stableCount, setStableCount] = useState(0);
  const [ambulanceLocation, setAmbulanceLocation] = useState<[number, number] | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [assignedHospital, setAssignedHospital] = useState('AIIMS Delhi Trauma');

  useEffect(() => {
    setIsMounted(true);
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const newLat = pos.coords.latitude;
          const newLng = pos.coords.longitude;
          const newAcc = pos.coords.accuracy;

          if (newAcc > 100 && hasInitialLock) return;

          setHasInitialLock(prev => {
            if (!prev) {
              setLocation([newLat, newLng]);
              return true;
            } else {
              setStableCount(c => Math.min(c + 1, 10));

              setLocation(current => {
                if (!current) return [newLat, newLng];
                const alpha = stableCount < 5 ? 0.3 : 0.05;

                const latDiff = Math.abs(newLat - current[0]);
                const lngDiff = Math.abs(newLng - current[1]);
                if (latDiff < 0.000005 && lngDiff < 0.000005) return current;

                return [
                  current[0] + (newLat - current[0]) * alpha,
                  current[1] + (newLng - current[1]) * alpha
                ];
              });
              return true;
            }
          });

          setAccuracy(newAcc);
          setGpsStatus('Acquired');

          if (trackingActive) {
            socket.emit('update_location', {
              emergencyId: 'EMER-777',
              location: [newLat, newLng]
            });
          }
        },
        (err) => {
          console.error(err);
          setGpsStatus('Error');
        },
        {
          enableHighAccuracy: true,
          maximumAge: 1000,
          timeout: 10000
        }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [trackingActive, stableCount]);

  useEffect(() => {
    if (autoSos && hasInitialLock && !sosActive && !trackingActive) {
      triggerSOSInitial();
    }
  }, [autoSos, hasInitialLock, sosActive, trackingActive]);

  useEffect(() => {
    socket.on('ambulance_location_update', (data) => {
      setAmbulanceLocation(data.location);
    });
    return () => {
      socket.off('ambulance_location_update');
    };
  }, []);

  const triggerSOSInitial = () => {
    setSosActive(true);
    setShowQuestionnaire(true);
    setTriageStep(1);

    if (location) {
      socket.emit('initial_sos_alert', {
        coordinates: [location[1], location[0]],
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleTriageAnswer = (key: string, value: string) => {
    const newData = { ...triageData, [key]: value };
    setTriageData(newData);

    if (triageStep < 3) {
      setTriageStep(triageStep + 1);
    } else {
      finalizeEmergency();
    }
  };

  const finalizeEmergency = async () => {
    setShowQuestionnaire(false);
    setTrackingActive(true);

    if (location) {
      if (location[1] < 75) {
        setAssignedHospital('Ruby Hall Clinic (Pune)');
      } else {
        setAssignedHospital('AIIMS Delhi Trauma');
      }
    }

    const mockLat = location ? location[0] + 0.005 : 28.6189;
    const mockLng = location ? location[1] + 0.005 : 77.2140;
    setAmbulanceLocation([mockLat, mockLng]);

    try {
      await api.post('/emergency', {
        patientLocation: {
          type: 'Point',
          coordinates: [location ? location[1] : 77.2090, location ? location[0] : 28.6139]
        },
        triageData
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans pb-24 overflow-x-hidden">
      <header className="p-6 bg-white flex justify-between items-center border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-100">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black text-slate-800 tracking-tighter uppercase">MediRush</h1>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/profile">
             <div className="w-10 h-10 bg-blue-600 rounded-2xl border-2 border-white shadow-sm overflow-hidden flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:scale-110 transition-transform">
                {formData?.name?.split(' ').map((n: string) => n[0]).join('') || 'JW'}
             </div>
          </Link>
          <button 
            onClick={() => { logout(); router.push('/'); }}
            className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-200 text-red-600 hover:bg-red-50 transition-colors shadow-sm"
          >
            <Power className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="p-6 max-w-lg mx-auto min-h-[80vh] flex flex-col justify-center">
        {!hasInitialLock ? (
          <div className="text-center py-20 flex flex-col items-center">
            <div className="w-32 h-32 bg-blue-600/10 rounded-[48px] flex items-center justify-center mb-10 border border-blue-500/20 relative mx-auto">
              <div className="absolute inset-0 bg-blue-500/10 rounded-[48px] animate-ping" />
              <Navigation size={48} className="text-blue-500 rotate-45 animate-pulse" />
            </div>
            <h3 className="text-2xl font-black italic tracking-tighter uppercase mb-2">Establishing Link...</h3>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing Precision Satellites</p>
          </div>
        ) : !trackingActive ? (
          <>
            <div className="mb-10 text-center">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase mb-2 leading-none">
                {stableCount < 8 ? 'Stabilizing GPS...' : 'Ready for Assistance.'}
              </h2>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">
                {stableCount < 8 ? 'Acquiring Surgical Accuracy' : 'Precision Response Active • GPS Secured'}
              </p>
            </div>

            <div className="w-full h-80 bg-white rounded-[48px] mb-8 relative overflow-hidden border-4 border-white shadow-2xl shadow-blue-900/10">
              {location && <RealTimeMap userLocation={location} accuracy={accuracy} zoom={14} />}

              <div className="absolute top-6 left-6 right-6 z-10 flex flex-col gap-2">
                <div className="flex justify-between items-center bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-blue-100">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${gpsStatus === 'Acquired' ? 'bg-green-600' :
                        gpsStatus === 'Searching' ? 'bg-yellow-500' : 'bg-red-600'
                      }`} />
                    <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">
                      GPS: {gpsStatus === 'Acquired' ? 'ONLINE' : gpsStatus}
                    </span>
                  </div>
                  <span className="text-[8px] font-mono text-slate-400">
                    {location ? `${location[0].toFixed(5)}, ${location[1].toFixed(5)}` : 'Awaiting Lock...'}
                  </span>
                </div>
                {gpsStatus === 'Error' && (
                  <div className="bg-red-600 text-white text-[8px] font-black px-4 py-2 rounded-xl text-center uppercase tracking-widest shadow-lg">
                    Please Enable Location Permissions
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-8 rounded-[40px] text-center border border-gray-100 shadow-xl shadow-blue-900/5">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 mx-auto"><Activity size={24} /></div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                <p className="text-xl font-black text-slate-900">HEALTHY</p>
              </div>
              <div className="bg-white p-8 rounded-[40px] text-center border border-gray-100 shadow-xl shadow-blue-900/5">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-4 mx-auto"><ShieldCircle size={24} /></div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Safety</p>
                <p className="text-xl font-black text-slate-900">LOCKED</p>
              </div>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="h-[500px] bg-white rounded-[48px] relative overflow-hidden shadow-2xl border-4 border-white">
              <RealTimeMap
                userLocation={location}
                targetLocation={ambulanceLocation || (location ? [location[0] + 0.005, location[1] + 0.005] : undefined)}
                accuracy={accuracy}
                zoom={15}
                mode="patient"
              />

              <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-10">
                <div className="bg-slate-950/90 backdrop-blur-xl px-6 py-3 rounded-3xl border border-white/10 shadow-2xl">
                  <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-1">Emergency Dispatch</p>
                  <p className="text-[13px] font-black text-white font-mono uppercase tracking-tighter">AMBULANCE_911 • EN ROUTE</p>
                </div>
                <div className="bg-white px-6 py-3 rounded-3xl shadow-2xl border border-slate-100">
                  <p className="text-lg font-black text-slate-900 tracking-tighter">ETA: 2m</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-600 p-10 rounded-[48px] shadow-2xl shadow-blue-500/30 text-white flex items-center justify-between group overflow-hidden relative">
              <div className="relative z-10 transition-transform group-hover:translate-x-2">
                <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">Destination Center</p>
                <h4 className="text-2xl font-black uppercase tracking-tighter italic">{assignedHospital}</h4>
              </div>
              <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-blue-600 shadow-xl group-hover:rotate-12 transition-all relative z-10">
                <Phone size={32} />
              </div>
              <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none transition-transform group-hover:scale-150"><Activity size={100} /></div>
            </div>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {!trackingActive && !showQuestionnaire && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-12 left-0 right-0 p-6 flex justify-center z-50 px-10"
          >
            <div className="relative w-full max-w-lg">
              <button
                onClick={triggerSOSInitial}
                disabled={stableCount < 5}
                className={`w-full h-32 rounded-[48px] flex flex-col items-center justify-center relative overflow-hidden transition-all shadow-2xl shadow-red-500/40 ${
                  stableCount < 5 ? 'bg-slate-300 pointer-events-none' : 'bg-red-600 hover:bg-red-700 active:scale-95'
                }`}
              >
                <div className="relative z-10 flex flex-col items-center text-white">
                  <span className="text-4xl font-black mb-1 italic">SOS</span>
                  <span className="text-[8px] font-bold uppercase tracking-[0.3em] opacity-80">Trigger Dispatch</span>
                </div>
                <motion.div
                  animate={{ scale: [1, 1.4], opacity: [0.3, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-red-600 rounded-[48px] -z-10 shadow-inner"
                />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQuestionnaire && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-6"
          >
            <div className="w-full max-w-sm text-white">
              <AnimatePresence mode="wait">
                {showQuestionnaire ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="flex justify-between items-center mb-10">
                      <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/10 px-3 py-1 rounded-full">Situational Triage</span>
                      <span className="text-[11px] font-black text-white/30 uppercase font-mono">{triageStep}/3</span>
                    </div>

                    {triageStep === 1 && (
                      <div>
                        <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-10 leading-none">Primary<br />Condition?</h3>
                        <div className="space-y-4">
                          {['Chest Pain', 'Trouble Breathing', 'Accident/Injury', 'Others'].map(opt => (
                            <button key={opt} onClick={() => handleTriageAnswer('main_issue', opt)} className="w-full py-5 bg-white/5 border border-white/10 rounded-3xl font-black hover:bg-white/10 transition-all text-left px-8 uppercase text-xs tracking-widest">{opt}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {triageStep === 2 && (
                      <div>
                        <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-10 leading-none">Level of<br />Pain?</h3>
                        <div className="space-y-4">
                          {['Critical (10)', 'Severe (7-9)', 'Moderate (4-6)', 'Mild (1-3)'].map(opt => (
                            <button key={opt} onClick={() => handleTriageAnswer('pain_level', opt)} className="w-full py-5 bg-white/5 border border-white/10 rounded-3xl font-black hover:bg-white/10 transition-all text-left px-8 uppercase text-xs tracking-widest">{opt}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {triageStep === 3 && (
                      <div>
                        <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-10 leading-none">Are you<br />Alone?</h3>
                        <div className="space-y-4">
                          {['I am alone', 'Someone is with me', 'Help is nearby'].map(opt => (
                            <button key={opt} onClick={() => handleTriageAnswer('companionship', opt)} className="w-full py-5 bg-white/5 border border-white/10 rounded-3xl font-black hover:bg-white/10 transition-all text-left px-8 uppercase text-xs tracking-widest">{opt}</button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="text-center">
                    <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mb-8 mx-auto border border-red-500/20">
                      <Activity className="w-10 h-10 text-red-500 animate-pulse" />
                    </div>
                    <h3 className="text-4xl font-black italic tracking-tighter uppercase mb-3">CONNECTED.</h3>
                    <p className="text-slate-500 font-bold text-[11px] uppercase tracking-widest mb-10 leading-relaxed px-4">Establishing encrypted link to nearest medical unit...</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Tactical Icon Support
const ShieldCircle = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 8V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default PatientDashboard;
