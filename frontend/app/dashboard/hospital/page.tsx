"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Archive, 
  Truck, 
  Settings, 
  Power,
  Search,
  Bell,
  Activity,
  User,
  AlertTriangle,
  Hospital
} from 'lucide-react';
import { socket } from '@/lib/socket';
import dynamic from 'next/dynamic';

const RealTimeMap = dynamic(() => import('@/components/RealTimeMap'), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse rounded-[48px]" />
});

import { useAuth } from '@/context/AuthContext';

const HospitalDashboard = () => {
  const router = useRouter();
  const { user, login: updateAuth, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [isSosActive, setIsSosActive] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // Use user from context instead of static state
  const [userData, setUserData] = useState({
    name: user?.name || "Dr. Sarah West",
    role: user?.role || "Hospital Clinical Director",
    email: user?.email || "sarah.west@medirush.hsp",
    phone: user?.phone || "+1 (555) 441-5678",
    employeeId: "#HSP-4411",
    clearance: "LEVEL 4"
  });

  const [activeEmergency, setActiveEmergency] = useState<any>(null);

  React.useEffect(() => {
    socket.emit('join_room', 'EMER-777'); // Join demo room

    socket.on('ambulance_location_update', (data) => {
      // data: { ambulanceId, location: [lat, lng] }
      setActiveEmergency((prev: any) => ({
        ...prev,
        ambulanceLocation: data.location
      }));
    });

    socket.on('patient_location_broadcast', (data) => {
       setActiveEmergency((prev: any) => ({
          ...prev,
          patientLocation: data.location
       }));
    });

    return () => {
      socket.off('ambulance_location_update');
      socket.off('patient_location_broadcast');
    };
  }, []);

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col p-6 shadow-sm z-20">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
          <div>
            <h1 className="text-xl font-black text-blue-900 leading-none">MediRush 2.0</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Hospital Control</p>
          </div>
        </div>

        <div className="space-y-1">
          <SidebarItem icon={<LayoutDashboard size={20}/>} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={<MapIcon size={20}/>} label="Emergency Map" active={activeTab === 'map'} onClick={() => setActiveTab('map')} />
          <SidebarItem icon={<Archive size={20}/>} label="Resources" active={activeTab === 'resources'} onClick={() => setActiveTab('resources')} />
          <SidebarItem icon={<Truck size={20}/>} label="Dispatch" active={activeTab === 'dispatch'} onClick={() => setActiveTab('dispatch')} />
          <SidebarItem icon={<Settings size={20}/>} label="Control Panel" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        <div className="mt-auto pt-6 space-y-4">
           <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <p className="text-xs font-bold text-blue-800 mb-2 uppercase tracking-tight">System Status</p>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                 <span className="text-sm font-bold text-blue-900">Connected</span>
              </div>
           </div>
           
           <button 
             onClick={() => { logout(); router.push('/'); }}
             className="w-full flex items-center gap-3 px-4 py-3 text-red-600 font-bold hover:bg-red-50 rounded-xl transition-all"
           >
              <Power size={20} />
              <span>Logout</span>
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search patients, units or hospitals..." 
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-2.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSosActive(true)}
              className="bg-red-600 text-white px-5 py-2 rounded-full text-sm font-bold shadow-lg shadow-red-100 hover:shadow-red-200 flex items-center gap-2 transition-all active:scale-95 hover:bg-red-700"
            >
               <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
               SOS Alert
            </button>
            <div className="relative">
               <Bell 
                  className={`cursor-pointer transition-all ${isNotificationsOpen ? 'text-blue-600 scale-110' : 'text-gray-400 hover:text-blue-600'}`} 
                  size={20} 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
               />
               <AnimatePresence>
                  {isNotificationsOpen && (
                     <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 z-50 overflow-hidden text-left"
                     >
                        <h4 className="font-black text-blue-900 uppercase text-xs mb-4 tracking-widest">Facility Alerts</h4>
                        <div className="space-y-4">
                           <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                              <p className="text-xs font-bold text-blue-900">Shift Change</p>
                              <p className="text-[10px] text-blue-600 font-bold">Night shift staff have arrived.</p>
                           </div>
                           <div className="p-3 bg-red-50 rounded-xl border border-red-100">
                              <p className="text-xs font-bold text-red-900">Supply Warning</p>
                              <p className="text-[10px] text-red-600 font-bold">Oxygen levels are at 15% reserve.</p>
                           </div>
                        </div>
                        <button className="w-full mt-4 py-2 text-[10px] font-black uppercase text-gray-400 hover:text-blue-600 transition-colors">Acknowledge All</button>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>
            <Settings 
               className={`cursor-pointer transition-all ${activeTab === 'settings' ? 'text-blue-600 scale-110' : 'text-gray-400 hover:text-blue-600'}`} 
               size={20} 
               onClick={() => setActiveTab('settings')}
            />
            <button 
              onClick={() => router.push('/dashboard/profile')}
              className={`flex items-center gap-3 pl-4 border-l border-gray-100 hover:opacity-80 transition-all ${activeTab === 'profile' ? 'text-blue-600' : ''}`}
            >
               <div className="text-right">
                  <p className="text-sm font-bold text-gray-800">{userData.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Clinical Director</p>
               </div>
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" className="w-10 h-10 rounded-full border border-gray-200 shadow-sm" alt="admin" />
            </button>
          </div>
        </header>

        {/* Dynamic Main Content */}
        <main className="p-8">
           {activeTab === 'dashboard' && renderDashboard()}
           {activeTab === 'map' && (
              <div className="relative h-[650px] w-full bg-white rounded-[40px] overflow-hidden shadow-2xl border-8 border-white group">
                 <RealTimeMap 
                   userLocation={[28.6139, 77.2090]} // Delta Center
                   targetLocation={activeEmergency?.ambulanceLocation || [28.6180, 77.2150]}
                   patientLocation={activeEmergency?.patientLocation || [28.6100, 77.2000]}
                   hospitals={[{ name: 'AIIMS Delhi', location: [28.6139, 77.2090] }]}
                   mode="hospital"
                 />

                 {/* Tactical Map Overlay */}
                 <div className="absolute top-10 left-10 z-20 flex flex-col gap-4">
                    <div className="bg-slate-900/90 backdrop-blur-xl p-6 rounded-[32px] border border-white/10 shadow-3xl w-72">
                       <div className="flex justify-between items-center mb-6">
                          <div className="flex items-center gap-2">
                             <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                             <p className="text-[10px] font-black text-white uppercase tracking-widest">Active Rescue: UNIT_911</p>
                          </div>
                          <Activity size={14} className="text-red-500" />
                       </div>
                       <div className="space-y-4">
                          <div>
                             <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Incoming Condition</p>
                             <p className="text-sm font-black text-white uppercase italic">Critical Cardiac Alert</p>
                          </div>
                          <div className="flex justify-between items-end">
                             <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Target ETA</p>
                                <p className="text-2xl font-black text-blue-400">4m 12s</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">ICU Slot</p>
                                <p className="text-xs font-black text-green-500">RESERVED</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl border border-slate-100 shadow-xl w-48">
                       <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-3">Map Legend</p>
                       <div className="space-y-2">
                          <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                             <p className="text-[10px] font-bold text-slate-700">Hospital (Alpha)</p>
                          </div>
                          <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse" />
                             <p className="text-[10px] font-bold text-slate-700">Ambulance_911</p>
                          </div>
                          <div className="flex items-center gap-3">
                             <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                             <p className="text-[10px] font-bold text-slate-700">Extraction Pt</p>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Bottom Controls */}
                 <div className="absolute bottom-10 right-10 z-20 flex gap-3">
                    <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl italic">
                       Contact Dispatch
                    </button>
                    <button className="bg-blue-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl hover:bg-blue-700 transition-all">
                       <Truck size={20} />
                    </button>
                 </div>
              </div>
           )}
           {activeTab === 'resources' && renderResources()}
           {activeTab === 'dispatch' && renderDispatch()}
           {activeTab === 'settings' && renderSettings()}
           {activeTab === 'profile' && renderProfile(userData, setUserData, isEditing, setIsEditing, handleProfileUpdate, router)}
        </main>
      </div>

      {/* Global SOS Overlay */}
      <AnimatePresence>
        {isSosActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200"
            >
               <div className="bg-red-600 p-10 text-white text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                     <AlertTriangle size={32} />
                     <h2 className="text-4xl font-black uppercase tracking-tight">Hospital SOS Mode</h2>
                  </div>
                  <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Clinical Emergency Protocol Active</p>
               </div>
               
               <div className="p-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                     {/* Left: Actions */}
                     <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                           <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                           <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest">Urgent Protocols</h4>
                        </div>
                        <div className="space-y-3">
                           <button className="w-full py-4 bg-red-600 text-white rounded-xl font-bold uppercase text-sm hover:bg-red-700 transition-colors shadow-md shadow-red-100 italic">
                              Recall All Staff
                           </button>
                           <button className="w-full py-4 bg-white text-gray-950 border border-gray-200 rounded-xl font-bold uppercase text-sm hover:bg-gray-50 transition-colors">
                              Request Supply Airlift
                           </button>
                        </div>
                     </div>
                     
                     {/* Right: Status */}
                     <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                           <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                           <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest">Facility Control</h4>
                        </div>
                        <div className="space-y-4">
                           {[
                              { label: 'Power Grid', status: 'Back-up OK', color: 'text-blue-600' },
                              { label: 'ICU Status', status: 'Locked Down', color: 'text-red-600' },
                              { label: 'Police Liaison', status: 'On-site', color: 'text-green-600' },
                              { label: 'Biohazard Auth', status: 'Verified', color: 'text-green-600' }
                           ].map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center pb-2 border-b border-gray-100">
                                 <span className="text-sm font-bold text-gray-950">{item.label}</span>
                                 <span className={`text-sm font-black uppercase tracking-wider ${item.color}`}>{item.status}</span>
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>
                  
                  <div className="pt-8 border-t border-gray-100 flex justify-center">
                     <button 
                       onClick={() => setIsSosActive(false)}
                       className="flex items-center gap-3 px-10 py-4 bg-gray-900 text-white rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-black transition-all active:scale-95"
                     >
                       <Power size={18} />
                       Rescind SOS Alert
                     </button>
                  </div>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Sub-render functions ---

const renderDashboard = () => (
  <>
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Active SOS Events" value="12" change="+2 in last 5m" icon={<Activity className="text-red-500" />} />
        <StatCard title="Avg. Response" value="4m 12s" change="-10% from yesterday" icon={<Truck className="text-blue-500" />} />
        <StatCard title="Overall Efficiency" value="98%" change="Stable" icon={<ShieldCircle className="text-green-500" />} />
        <StatCard title="ICU Availability" value="45/120" change="Critical in Sector 4" icon={<Hospital className="text-purple-500" />} color="text-red-600" />
     </div>

     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Patient Monitor Column */}
        <div className="lg:col-span-2 bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Incoming Patient Monitor</h3>
              <div className="flex gap-2">
                 <button className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-bold text-gray-500 border border-gray-100 hover:bg-gray-100">Filters</button>
                 <button className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-bold text-gray-500 border border-gray-100 hover:bg-gray-100">Export Logs</button>
              </div>
           </div>

           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead>
                    <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                       <th className="pb-4">Incident ID</th>
                       <th className="pb-4">ETA</th>
                       <th className="pb-4">Status</th>
                       <th className="pb-4">Type</th>
                       <th className="pb-4">Priority</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                    <TableRow id="#442" eta="4m" status="EN ROUTE" type="Trauma" priority="HIGH" color="text-red-600" />
                    <TableRow id="#445" eta="12m" status="DISPATCHED" type="Cardiac" priority="HIGH" color="text-red-600" />
                    <TableRow id="#448" eta="18m" status="DISPATCHED" type="Respiratory" priority="MED" color="text-gray-400" />
                    <TableRow id="#451" eta="22m" status="STANDBY" type="Neuro" priority="MED" color="text-gray-400" />
                 </tbody>
              </table>
           </div>

           <div className="mt-8 relative h-64 bg-slate-100 rounded-3xl overflow-hidden group">
              <img 
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" 
                alt="Map" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 to-transparent" />
              <div className="absolute bottom-6 left-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-widest mb-1">Real-time Unit Tracking</p>
                  <h4 className="text-2xl font-black">14 Active Ambulances</h4>
              </div>
           </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8">
           <div className="bg-[#0D3B66] text-white rounded-[32px] p-8 shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-6">
                    <Activity size={24} className="text-blue-400" />
                    <h3 className="font-bold uppercase tracking-widest text-sm">AI Resource Forecast</h3>
                 </div>
                 <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 mb-6">
                    <p className="text-xs text-blue-200 mb-2">System Suggestion</p>
                    <p className="text-sm font-medium leading-relaxed">
                       Redirect next <span className="text-white font-bold underline">2 non-critical</span> cases to Metro Clinic. Current ICU surge predicted within 45 mins.
                    </p>
                 </div>
                 <div className="flex items-center gap-3 bg-red-500/20 p-4 rounded-xl border border-red-500/30">
                    <AlertTriangle className="text-red-400" size={18} />
                    <p className="text-xs font-bold text-red-200 uppercase">Critical Capacity Reached</p>
                 </div>
              </div>
              {/* Decorative Blobs */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 blur-3xl rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400/10 blur-3xl rounded-full" />
           </div>

           <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Live Fleet Status</h3>
              <div className="space-y-6">
                 <FleetItem name="Metro Clinic" progress={42} color="bg-green-500" />
                 <FleetItem name="St. Jude Trauma" progress={9} color="bg-red-500" />
                 <FleetItem name="City General" progress={78} color="bg-blue-500" />
              </div>
              <button className="w-full mt-8 py-4 border-2 border-dashed border-gray-200 rounded-2xl text-xs font-black text-gray-400 uppercase tracking-widest hover:border-blue-300 hover:text-blue-500 transition-all">
                 Generate Predictive Report
              </button>
           </div>
           
           <div className="bg-black text-white rounded-[32px] p-8 shadow-2xl">
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Hospital Health Index</p>
                    <h4 className="text-4xl font-black italic tracking-tighter">94.8</h4>
                 </div>
                 <div className="bg-green-500 h-10 w-10 rounded-full flex items-center justify-center">
                    <Activity size={20} className="text-white" />
                 </div>
              </div>
              <p className="text-[10px] text-green-400 font-bold uppercase">+1.2% efficiency vs last hour</p>
           </div>
        </div>
     </div>
  </>
);

const renderMap = (selectedUnit: any, setSelectedUnit: any) => {
  const units = [
    { id: 'A-12', x: '25%', y: '40%', status: 'EN ROUTE', type: 'Trauma', speed: '64 km/h' },
    { id: 'B-44', x: '65%', y: '25%', status: 'ON SITE', type: 'Cardiac', speed: '0 km/h' },
    { id: 'C-09', x: '45%', y: '75%', status: 'EN ROUTE', type: 'Pediatric', speed: '82 km/h' },
  ];

  const hospitals = [
    { name: 'City General', x: '10%', y: '15%' },
    { name: 'Metro Clinic', x: '85%', y: '60%' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-[calc(100vh-160px)] bg-[#050B18] rounded-[48px] shadow-2xl border border-blue-900/30 relative overflow-hidden group"
    >
      {/* Tactical Grid Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#1E40AF 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 to-transparent pointer-events-none" />
      
      {/* Animated Scan Line */}
      <motion.div 
        animate={{ top: ['0%', '100%'] }} 
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        className="absolute left-0 right-0 h-[1px] bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-0" 
      />

      {/* Hospital Markers */}
      {hospitals.map((h, i) => (
        <div key={i} className="absolute z-10" style={{ left: h.x, top: h.y }}>
           <div className="relative">
              <div className="w-4 h-4 bg-blue-500 rounded-sm rotate-45 border-2 border-white shadow-[0_0_20px_rgba(59,130,246,0.8)]" />
              <div className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-900/80 backdrop-blur-md px-3 py-1 rounded-lg border border-blue-500/30">
                 <p className="text-[10px] font-black text-blue-100 uppercase tracking-tighter">{h.name}</p>
              </div>
           </div>
        </div>
      ))}

      {/* Trajectories */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        <motion.path 
          d="M 100 150 Q 300 300 250 400" 
          stroke="url(#grad1)" 
          strokeWidth="2" 
          fill="transparent" 
          strokeDasharray="10 5"
          animate={{ strokeDashoffset: [-20, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#EF4444', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
      </svg>

      {/* Unit Markers */}
      {units.map((unit) => (
        <motion.div 
          key={unit.id}
          className="absolute z-20 cursor-pointer"
          style={{ left: unit.x, top: unit.y }}
          whileHover={{ scale: 1.2 }}
          onClick={() => setSelectedUnit(unit)}
        >
           <div className="relative group/unit">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-lg ${unit.status === 'EN ROUTE' ? 'bg-red-600 animate-pulse' : 'bg-green-600'}`}>
                 <Truck size={14} className="text-white" />
              </div>
              
              {/* Unit Tag */}
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-[8px] font-bold text-white whitespace-nowrap opacity-0 group-hover/unit:opacity-100 transition-opacity uppercase">
                 Unit {unit.id}
              </div>
           </div>
        </motion.div>
      ))}

      {/* UI Overlay: Unit HUD */}
      <AnimatePresence>
        {selectedUnit && (
          <motion.div 
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            className="absolute top-8 left-8 w-80 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 text-white z-30 shadow-2xl"
          >
             <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-2xl font-black italic tracking-tighter">Tactical HUD</h3>
                   <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Selected Unit: {selectedUnit.id}</p>
                </div>
                <button onClick={() => setSelectedUnit(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Power size={18} className="rotate-90" />
                </button>
             </div>

             <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                      <p className="text-[8px] font-bold text-gray-500 uppercase mb-1">Status</p>
                      <p className="text-xs font-black text-red-500 uppercase tracking-widest">{selectedUnit.status}</p>
                   </div>
                   <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                      <p className="text-[8px] font-bold text-gray-500 uppercase mb-1">Speed</p>
                      <p className="text-xs font-black text-white uppercase tracking-widest">{selectedUnit.speed}</p>
                   </div>
                </div>

                <div className="bg-white/5 p-6 rounded-[32px] border border-white/5">
                   <p className="text-[8px] font-bold text-gray-500 uppercase mb-4 tracking-[0.2em]">Patient Payload</p>
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-red-600/20 rounded-2xl flex items-center justify-center border border-red-500/30">
                         <Activity className="text-red-500" size={20} />
                      </div>
                      <div>
                         <p className="text-sm font-black">{selectedUnit.type} Critical</p>
                         <p className="text-[10px] font-bold text-gray-400 uppercase">Priority: Extreme</p>
                      </div>
                   </div>
                </div>
                
                <button className="w-full py-4 bg-blue-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20">
                   Establish Direct Comms
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Controls */}
      <div className="absolute bottom-8 right-8 flex flex-col gap-4 z-30">
         <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex flex-col gap-2">
            <button className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl text-blue-400 transition-all border border-transparent hover:border-blue-500/50"><Search size={20}/></button>
            <button className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl text-blue-400 transition-all border border-transparent hover:border-blue-500/50"><MapIcon size={20}/></button>
            <button className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl text-blue-400 transition-all border border-transparent hover:border-blue-500/50"><Settings size={20}/></button>
         </div>
         <button className="bg-red-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-black shadow-xl shadow-red-900/20 hover:scale-110 active:scale-95 transition-all">SOS</button>
      </div>

      {/* Decorative Compass */}
      <div className="absolute bottom-8 left-8 opacity-20 pointer-events-none">
         <div className="w-12 h-12 rounded-full border border-blue-500 flex items-center justify-center">
            <div className="w-0.5 h-6 bg-blue-500 -mt-3" />
            <div className="absolute text-[8px] font-bold text-blue-500 -top-2">N</div>
         </div>
      </div>
    </motion.div>
  );
};

const renderResources = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-8"
  >
     <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase mb-2">Resource Inventory</h2>
           <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Real-time clinical supplies & availability</p>
        </div>
        <button className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black uppercase text-sm shadow-xl shadow-blue-100">Add Resource</button>
     </div>
     
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <ResourceCard title="Oxygen Supply" value="840L" status="Optimized" color="blue" />
        <ResourceCard title="Blood Bank (O-)" value="12 Units" status="Low Stock" color="red" />
        <ResourceCard title="ICU Ventilators" value="18/24" status="Stable" color="green" />
        <ResourceCard title="Trauma Kits" value="142" status="Refill Needed" color="orange" />
        <ResourceCard title="Cardiac Units" value="9" status="Optimized" color="blue" />
        <ResourceCard title="Antivenom Stock" value="44" status="Stable" color="green" />
     </div>
  </motion.div>
);

const renderDispatch = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-[40px] p-8 shadow-sm border border-gray-100"
  >
     <h2 className="text-2xl font-black text-blue-900 tracking-tighter uppercase mb-8">Active Dispatch Queue</h2>
     <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
           <div key={i} className="flex items-center justify-between p-6 bg-gray-50 rounded-[32px] border border-gray-100 hover:border-blue-200 transition-all group">
              <div className="flex items-center gap-6">
                 <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    <Truck className="text-blue-600" size={24} />
                 </div>
                 <div>
                    <h4 className="font-black text-blue-900 italic tracking-tighter">UNIT_MED_{400 + i}</h4>
                    <p className="text-xs font-bold text-gray-400 uppercase">Deployed to Sector {i * 2} • ETA 4m 12s</p>
                 </div>
              </div>
              <button className="px-6 py-3 bg-white text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm hover:bg-blue-600 hover:text-white transition-all">Direct Contact</button>
           </div>
        ))}
     </div>
  </motion.div>
);

const renderProfile = (userData: any, setUserData: any, isEditing: any, setIsEditing: any, handleProfileUpdate: any, router: any) => (
   <motion.div 
     initial={{ opacity: 0, scale: 0.98 }}
     animate={{ opacity: 1, scale: 1 }}
     className="max-w-5xl mx-auto"
   >
      <div className="bg-white rounded-[48px] shadow-sm border border-gray-100 overflow-hidden">
         <div className="h-48 bg-gradient-to-r from-blue-600 to-blue-400 relative">
            <div className="absolute -bottom-16 left-12 p-2 bg-white rounded-[40px] shadow-xl">
               <img 
                 src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" 
                 className="w-32 h-32 rounded-[32px] object-cover" 
                 alt="Profile" 
               />
            </div>
         </div>
         
         <div className="pt-20 px-12 pb-12">
            <div className="flex justify-between items-start mb-10">
               <div>
                  {isEditing ? (
                    <input 
                      className="text-4xl font-black text-blue-900 tracking-tighter mb-1 border-b-2 border-blue-600 outline-none w-full bg-blue-50/50 px-2 rounded-lg"
                      value={userData.name}
                      onChange={(e) => setUserData({...userData, name: e.target.value})}
                    />
                  ) : (
                    <h2 className="text-4xl font-black text-blue-900 tracking-tighter mb-1">{userData.name}</h2>
                  )}
                  <p className="text-lg font-bold text-blue-500 uppercase tracking-widest">{userData.role}</p>
               </div>
               <div className="flex gap-4">
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className={`px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest border transition-all ${
                      isEditing ? 'bg-green-600 text-white border-green-700' : 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-600 hover:text-white'
                    }`}
                  >
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </button>
                  <button 
                    onClick={() => router.push('/auth/login')}
                    className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-black uppercase text-xs tracking-widest border border-red-100 hover:bg-red-600 hover:text-white transition-all"
                  >
                    Switch Account
                  </button>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
               <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Account Metadata</p>
                  <div className="space-y-4">
                     <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-500">Employee ID</span>
                        {isEditing ? (
                          <input 
                            className="text-sm font-black text-blue-900 border-b border-blue-300 outline-none bg-transparent w-24 text-right"
                            value={userData.employeeId}
                            onChange={(e) => setUserData({...userData, employeeId: e.target.value})}
                          />
                        ) : (
                          <span className="text-sm font-black text-blue-900">{userData.employeeId}</span>
                        )}
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-500">Joined</span>
                        <span className="text-sm font-black text-blue-900">Nov 2023</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-500">Clearance</span>
                        <span className="text-sm font-black text-red-600 bg-red-50 px-2 py-0.5 rounded">{userData.clearance}</span>
                     </div>
                  </div>
               </div>
               
               <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Contact Details</p>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm text-blue-600"><User size={16}/></div>
                        {isEditing ? (
                          <input 
                            className="text-sm font-bold border-b border-blue-300 outline-none bg-transparent flex-1"
                            value={userData.email}
                            onChange={(e) => setUserData({...userData, email: e.target.value})}
                          />
                        ) : (
                          <span className="text-sm font-bold">{userData.email}</span>
                        )}
                     </div>
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm text-blue-600"><Truck size={16}/></div>
                        {isEditing ? (
                          <input 
                            className="text-sm font-bold border-b border-blue-300 outline-none bg-transparent flex-1"
                            value={userData.phone}
                            onChange={(e) => setUserData({...userData, phone: e.target.value})}
                          />
                        ) : (
                          <span className="text-sm font-bold">{userData.phone}</span>
                        )}
                     </div>
                  </div>
               </div>
               
               <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Security Overview</p>
                  <div className="space-y-4">
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-sm font-bold">2-Factor Auth Active</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <span className="text-sm font-bold">Last Login: 5m ago</span>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-blue-900 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl">
               <div className="relative z-10">
                  <h3 className="text-2xl font-black italic tracking-tighter mb-4 uppercase">Hospital Authorization Key</h3>
                  <div className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/10 font-mono text-sm break-all opacity-80">
                     MR_HSP_AUTH_0X5544CCBB_{userData.name.split(' ').pop().toUpperCase()}_{userData.name.split(' ')[0].toUpperCase()}
                  </div>
                  <p className="mt-4 text-xs font-bold text-blue-200 uppercase tracking-widest">Encrypted via MediRush Quantum Protocol</p>
               </div>
               <div className="absolute top-0 right-0 p-8 opacity-10"><ShieldCircle size={120}/></div>
            </div>
         </div>
      </div>
   </motion.div>
);

const renderSettings = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="max-w-4xl"
  >
     <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase mb-10">Control Panel Settings</h2>
     <div className="space-y-8">
        <section className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
           <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6">System Configuration</h3>
           <div className="space-y-6">
              <div className="flex items-center justify-between p-4 border-b border-gray-50">
                 <div>
                    <p className="font-bold text-blue-900 uppercase">AI Predictive Analytics</p>
                    <p className="text-xs text-gray-400">Enable machine learning for resource forecasting</p>
                 </div>
                 <div className="w-12 h-6 bg-blue-600 rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                 </div>
              </div>
              <div className="flex items-center justify-between p-4 border-b border-gray-50">
                 <div>
                    <p className="font-bold text-blue-900 uppercase">SOS Auto-Dispatch</p>
                    <p className="text-xs text-gray-400">Automatically assign nearest unit to critical calls</p>
                 </div>
                 <div className="w-12 h-6 bg-gray-200 rounded-full relative">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
                 </div>
              </div>
           </div>
        </section>
        
        <button className="w-full py-6 bg-red-600 text-white rounded-[32px] font-black uppercase tracking-wider shadow-2xl shadow-red-100 hover:scale-[1.01] transition-all active:scale-95">
           Emergency System Lockdown
        </button>
     </div>
  </motion.div>
);

const ResourceCard = ({ title, value, status, color }: any) => {
  const colors: any = {
     blue: 'text-blue-600 bg-blue-50',
     red: 'text-red-600 bg-red-50',
     green: 'text-green-600 bg-green-50',
     orange: 'text-orange-600 bg-orange-50'
  };
  return (
    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
       <div className={`w-12 h-12 ${colors[color]} rounded-2xl flex items-center justify-center mb-6`}>
          <Activity size={24} />
       </div>
       <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">{title}</h3>
       <div className="text-4xl font-black text-blue-900 tracking-tighter mb-4">{value}</div>
       <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${colors[color]} border border-current opacity-80`}>{status}</span>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all ${
      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-50'
    }`}
  >
    {icon}
    <span className={`text-sm font-bold ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
  </button>
);

const StatCard = ({ title, value, change, icon, color = 'text-gray-800' }: any) => (
  <div className="bg-white p-6 rounded-[28px] shadow-sm border border-gray-100">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 bg-gray-50 rounded-2xl`}>{icon}</div>
      <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Live</span>
    </div>
    <h3 className="text-sm font-bold text-gray-400 uppercase mb-1">{title}</h3>
    <div className={`text-3xl font-black ${color} tracking-tight mb-2 uppercase`}>{value}</div>
    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">{change}</p>
  </div>
);

const TableRow = ({ id, eta, status, type, priority, color }: any) => (
  <tr className="group hover:bg-gray-50 transition-all">
    <td className="py-5 font-bold text-blue-900 text-sm italic">{id}</td>
    <td className="py-5 flex items-center gap-2">
       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
       <span className="text-sm font-bold text-gray-700">{eta}</span>
    </td>
    <td className="py-5">
       <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">{status}</span>
    </td>
    <td className="py-5 text-sm font-bold text-gray-500 uppercase">{type}</td>
    <td className="py-5 text-sm font-black flex items-center gap-2 uppercase">
       <div className={`w-2 h-2 rounded-full ${color === 'text-red-600' ? 'bg-red-500' : 'bg-gray-300'}`} />
       <span className={color}>{priority}</span>
    </td>
  </tr>
);

const FleetItem = ({ name, progress, color }: any) => (
  <div>
     <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold text-gray-700">{name}</span>
        <span className={`text-[10px] font-black uppercase tracking-widest ${progress < 10 ? 'text-red-500' : 'text-green-500'}`}>
           {progress}% Free
        </span>
     </div>
     <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1 }}
          className={`h-full ${color}`}
        />
     </div>
  </div>
);

const ShieldCircle = ({ size = 24, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default HospitalDashboard;
