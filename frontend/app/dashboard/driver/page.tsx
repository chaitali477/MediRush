"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Navigation, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Menu,
  Phone,
  Settings,
  Activity
} from 'lucide-react';
import dynamic from 'next/dynamic';

const RealTimeMap = dynamic(() => import('@/components/RealTimeMap'), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#050B18] animate-pulse rounded-[48px]" />
});

const DriverDashboard = () => {
  const [status, setStatus] = useState('available'); // available, busy, on_route
  const [currentJob, setCurrentJob] = useState<any>(null);
  const [missionActive, setMissionActive] = useState(false);
  const [driverLocation, setDriverLocation] = useState<[number, number]>([28.6139, 77.2090]);
  const [accuracy, setAccuracy] = useState(50);
  const [hasInitialLock, setHasInitialLock] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const newLat = pos.coords.latitude;
          const newLng = pos.coords.longitude;
          
          setHasInitialLock(prev => {
            if (!prev) {
              setDriverLocation([newLat, newLng]);
              return true;
            } else {
              setDriverLocation(current => [
                current[0] + (newLat - current[0]) * 0.3,
                current[1] + (newLng - current[1]) * 0.3
              ]);
              return true;
            }
          });
          setAccuracy(pos.coords.accuracy);
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const simulateJob = () => {
    setCurrentJob({
      patientId: '#PAT-9022',
      locationName: 'Central Park West, Sector 7',
      coords: [driverLocation[0] + 0.005, driverLocation[1] + 0.005],
      eta: '4m 12s',
      condition: 'SEVERE CHEST PAIN',
      priority: 'CRITICAL',
      triage: {
        issue: 'Cardiac Arrest Risk',
        pain: 'Critical (10/10)',
        status: 'Unconscious/Alone'
      },
      assignedHospital: 'AIIMS Delhi Trauma'
    });
  };

  const acceptMission = () => {
    setMissionActive(true);
    setStatus('on_route');
  };

  if (!hasInitialLock) {
    return (
      <div className="min-h-screen bg-[#050B18] flex items-center justify-center">
         <div className="text-center">
            <div className="w-40 h-40 bg-blue-600/5 rounded-[48px] flex items-center justify-center mb-10 border border-blue-600/20 relative mx-auto">
               <div className="absolute inset-0 bg-blue-600/10 rounded-[48px] animate-ping" />
               <Navigation size={56} className="text-blue-600 rotate-45 animate-pulse" />
            </div>
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4 text-white">Initializing Unit</h2>
            <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Establishing Secure GPS Link</p>
         </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050B18] text-white font-sans overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 flex justify-between items-center bg-[#050B18] border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Navigation className="w-6 h-6 rotate-45" />
          </div>
          <div>
            <h1 className="text-xl font-black italic tracking-tighter uppercase leading-none">MediRush</h1>
            <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mt-1">Tactical Driver Interface</p>
          </div>
        </div>
        <div className="flex gap-4 items-center">
           <div className="text-right hidden sm:block">
              <p className="text-xs font-black uppercase tracking-widest">Officer Mike</p>
              <p className="text-[10px] text-blue-500 font-bold">UNIT_MED_911</p>
           </div>
           <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center border border-white/10">
              <Settings className="w-5 h-5 text-gray-500" />
           </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative flex flex-col">
         {!missionActive ? (
            <div className="flex-1 flex flex-col">
               {/* Status Strip */}
               <div className="p-6 flex gap-3 overflow-x-auto bg-black/20 backdrop-blur-md border-b border-white/5">
                  <StatusBtn label="Ready" active={status === 'available'} onClick={() => setStatus('available')} color="blue" />
                  <StatusBtn label="En Route" active={status === 'on_route'} onClick={() => setStatus('on_route')} color="red" />
                  <StatusBtn label="Hospitalized" active={status === 'busy'} onClick={() => setStatus('busy')} color="yellow" />
               </div>

               <div className="flex-1 flex flex-col items-center justify-center p-8">
                  {!currentJob ? (
                     <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center"
                     >
                        <div className="w-40 h-40 bg-blue-500/5 rounded-[48px] flex items-center justify-center mb-10 border border-blue-500/20 relative mx-auto">
                           <div className="absolute inset-0 bg-blue-500/10 rounded-[48px] animate-ping" />
                           <div className="absolute inset-4 border-2 border-dashed border-blue-500/30 rounded-[40px] animate-[spin_10s_linear_infinity]" />
                           <Navigation size={56} className="text-blue-500 rotate-45" />
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4">Awaiting Signal</h2>
                        <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] mb-10">Scanning Northern India Sector-A4</p>
                        <button 
                           onClick={simulateJob}
                           className="bg-white text-black px-12 py-5 rounded-[24px] font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
                        >
                           Manual Dispatch Test
                        </button>
                     </motion.div>
                  ) : (
                     <motion.div 
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="w-full max-w-md bg-slate-900 rounded-[48px] p-8 border border-white/10 shadow-3xl relative overflow-hidden"
                     >
                        <div className="relative z-10">
                           <div className="flex justify-between items-start mb-10">
                              <div>
                                 <div className="flex items-center gap-2 mb-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em]">Critical Alert</span>
                                 </div>
                                 <h3 className="text-3xl font-black tracking-tighter uppercase italic">{currentJob.condition}</h3>
                              </div>
                              <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/20 text-red-500">
                                 <AlertCircle size={32} />
                              </div>
                           </div>

                           <div className="space-y-6 mb-12">
                              <div className="flex items-center gap-5 p-4 bg-white/5 rounded-3xl border border-white/5">
                                 <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center"><MapPin size={20}/></div>
                                 <div>
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Patient Extracted From</p>
                                    <p className="font-bold text-sm tracking-tight">{currentJob.locationName}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-5 p-4 bg-white/5 rounded-3xl border border-white/5">
                                 <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center"><CheckCircle2 size={20}/></div>
                                 <div>
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Dyn-Allocated Hospital</p>
                                    <p className="font-bold text-sm tracking-tight">{currentJob.assignedHospital}</p>
                                 </div>
                              </div>
                           </div>

                           <div className="flex gap-4">
                              <button 
                                 onClick={acceptMission}
                                 className="flex-1 bg-blue-600 h-20 rounded-[30px] font-black text-lg uppercase tracking-tight shadow-xl shadow-blue-500/20 transform hover:bg-blue-700 active:scale-95 transition-all"
                              >
                                 Accept Mission
                              </button>
                              <button className="w-20 bg-white/5 h-20 rounded-[30px] flex items-center justify-center border border-white/10 hover:bg-white/10 transition-all">
                                 <Phone size={24} className="text-blue-400" />
                              </button>
                           </div>
                        </div>
                     </motion.div>
                  )}
               </div>
            </div>
         ) : (
            <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }}
               className="flex-1 flex flex-col"
            >
               {/* Mission Tactical HUD */}
               <div className="flex-1 relative overflow-hidden bg-slate-950">
                  <RealTimeMap userLocation={driverLocation} ambulanceLocation={currentJob.coords} accuracy={accuracy} zoom={15} />

                  {/* Top Data Overlay */}
                  <div className="absolute top-8 left-8 right-8 z-20 flex gap-4">
                     <div className="flex-1 bg-slate-900/90 backdrop-blur-2xl p-6 rounded-[32px] border border-white/10 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                           <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Clinical Triage Results</p>
                           <Activity size={14} className="text-blue-400" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <p className="text-[8px] font-bold text-slate-500 uppercase">Assessed Issue</p>
                              <p className="text-xs font-black uppercase">{currentJob.triage.issue}</p>
                           </div>
                           <div>
                              <p className="text-[8px] font-bold text-slate-500 uppercase">Pain Level</p>
                              <p className="text-xs font-black uppercase text-red-500">{currentJob.triage.pain}</p>
                           </div>
                        </div>
                     </div>
                     <div className="w-48 bg-blue-600 p-6 rounded-[32px] shadow-2xl shadow-blue-500/20">
                        <p className="text-[9px] font-black text-white/60 uppercase tracking-widest mb-1">Target ETA</p>
                        <p className="text-3xl font-black tracking-tighter">{currentJob.eta}</p>
                        <p className="text-[10px] font-bold mt-2 uppercase text-white/80">Unit: MED_911</p>
                     </div>
                  </div>

                  {/* Bottom Navigation Overlay */}
                  <div className="absolute bottom-8 left-8 right-8 z-20 bg-[#1E293B]/95 backdrop-blur-xl p-8 rounded-[40px] border border-white/10 shadow-3xl">
                     <div className="flex items-center gap-8">
                        <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center shadow-xl">
                           <Navigation size={32} className="rotate-45" />
                        </div>
                        <div className="flex-1">
                           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Tactical Navigation</h4>
                           <h3 className="text-xl font-black uppercase tracking-tight truncate">{currentJob.assignedHospital}</h3>
                           <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mt-1">Direct ICU Allocation Confirmed</p>
                        </div>
                        <button 
                           onClick={() => setMissionActive(false)}
                           className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all font-mono"
                        >
                           End
                        </button>
                     </div>
                  </div>
               </div>
            </motion.div>
         )}
      </div>

      {/* Nav Bar */}
      <div className="p-6 bg-[#050B18] border-t border-white/5 flex justify-around">
         <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20"><Navigation size={24}/></div>
         <div className="p-3 text-slate-500"><Activity size={24}/></div>
         <div className="p-3 text-slate-500"><AlertCircle size={24}/></div>
         <div className="p-3 text-slate-500"><Settings size={24}/></div>
      </div>
    </div>
  );
};

const StatusBtn = ({ label, active, onClick, color }: any) => {
  const colors: any = {
    blue: active ? 'bg-blue-600' : 'bg-white/5 text-blue-400 border-white/10',
    red: active ? 'bg-red-600' : 'bg-white/5 text-red-500 border-white/10',
    yellow: active ? 'bg-yellow-500 text-black' : 'bg-white/5 text-yellow-500 border-white/10'
  };

  return (
    <button 
      onClick={onClick}
      className={`px-8 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border transition-all ${colors[color]}`}
    >
      {label}
    </button>
  );
};

export default DriverDashboard;
