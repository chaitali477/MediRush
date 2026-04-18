"use client";
import React, { useState } from 'react';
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
  Hospital,
  ShieldAlert
} from 'lucide-react';
import { socket } from '@/lib/socket';

const AdminDashboard = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [isSosActive, setIsSosActive] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [isAutoDispatchEnabled, setIsAutoDispatchEnabled] = useState(false);
  const [isLockdownActive, setIsLockdownActive] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activeDispatchUnit, setActiveDispatchUnit] = useState<any>(null);
  const [userData, setUserData] = useState({
    name: "Dr. Sarah West",
    role: "Chief System Administrator",
    email: "sarah.west@medirush.gov",
    phone: "+1 (555) 092-1234",
    employeeId: "#ADM-9022",
    clearance: "LEVEL 5"
  });

  const [fleetLocation, setFleetLocation] = useState<any>({});

  React.useEffect(() => {
    socket.on('location_updated', (data) => {
      // data: { ambulanceId, location: [lat, lng] }
      setFleetLocation((prev: any) => ({
        ...prev,
        [data.ambulanceId]: data.location
      }));
    });

    return () => {
      socket.off('location_updated');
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
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Control Center</p>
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
             onClick={() => router.push('/')}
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
                        <h4 className="font-black text-blue-900 uppercase text-xs mb-4 tracking-widest">Recent Notifications</h4>
                        <div className="space-y-4">
                           <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                              <p className="text-xs font-bold text-blue-900">New Unit Available</p>
                              <p className="text-[10px] text-blue-600 font-bold">Ambulance A-12 is now free.</p>
                           </div>
                           <div className="p-3 bg-red-50 rounded-xl border border-red-100">
                              <p className="text-xs font-bold text-red-900">Critical SOS Alert</p>
                              <p className="text-[10px] text-red-600 font-bold">New high-priority call in Zone 4.</p>
                           </div>
                        </div>
                        <button className="w-full mt-4 py-2 text-[10px] font-black uppercase text-gray-400 hover:text-blue-600 transition-colors">Clear All Issues</button>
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
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 pl-4 border-l border-gray-100 hover:opacity-80 transition-all ${activeTab === 'profile' ? 'text-blue-600' : ''}`}
            >
               <div className="text-right">
                  <p className="text-sm font-bold text-gray-800">{userData.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Administrator</p>
               </div>
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" className="w-10 h-10 rounded-full border border-gray-200 shadow-sm" alt="admin" />
            </button>
          </div>
        </header>

        {/* Dynamic Main Content */}
        <main className="p-8">
           {activeTab === 'dashboard' && renderDashboard(setActiveTab)}
           {activeTab === 'map' && renderMap(selectedUnit, setSelectedUnit)}
           {activeTab === 'resources' && renderResources()}
           {activeTab === 'dispatch' && renderDispatch(activeDispatchUnit, setActiveDispatchUnit)}
           {activeTab === 'settings' && renderSettings(isAiEnabled, setIsAiEnabled, isAutoDispatchEnabled, setIsAutoDispatchEnabled, isLockdownActive, setIsLockdownActive)}
           {activeTab === 'profile' && renderProfile(userData, setUserData, isEditing, setIsEditing, handleProfileUpdate, router)}
        </main>
      </div>

      {/* Global Overlays (SOS & Lockdown) */}
      <AnimatePresence>
        {(isSosActive || isLockdownActive) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[100] ${isLockdownActive ? 'bg-black/95' : 'bg-gray-900/80'} backdrop-blur-md flex items-center justify-center p-6`}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border ${isLockdownActive ? 'border-red-900/50' : 'border-gray-200'}`}
            >
               <div className={`${isLockdownActive ? 'bg-red-950' : 'bg-red-600'} p-10 text-white text-center`}>
                  <div className="flex items-center justify-center gap-3 mb-4">
                     {isLockdownActive ? <Power size={32} className="animate-pulse" /> : <AlertTriangle size={32} />}
                     <h2 className="text-4xl font-black uppercase tracking-tight">
                        {isLockdownActive ? 'System Lockdown' : 'Critical SOS Mode'}
                     </h2>
                  </div>
                  <p className="text-sm font-bold opacity-80 uppercase tracking-widest text-white">
                     {isLockdownActive ? 'Total Security Containment Initiated' : 'Global Emergency Broadcast Protocol Active'}
                  </p>
               </div>
               
               <div className="p-12">
                  {isLockdownActive ? (
                     <div className="text-center space-y-8">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                           <ShieldAlert size={40} className="text-red-900" />
                        </div>
                        <p className="text-lg font-bold text-gray-600 italic">All external API endpoints have been severed. System wide containment active. Internal database access is restricted to Level 4 Clearance only.</p>
                        <button 
                           onClick={() => setIsLockdownActive(false)}
                           className="px-12 py-5 bg-red-950 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-all active:scale-95 shadow-2xl shadow-red-200"
                        >
                           Authorize System Restart
                        </button>
                     </div>
                  ) : (
                     <div className="">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                           {/* Left: Actions */}
                           <div className="space-y-6">
                              <div className="flex items-center gap-2 mb-2">
                                 <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                                 <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest">Priority Actions</h4>
                              </div>
                              <div className="space-y-3">
                                 <button className="w-full py-4 bg-red-600 text-white rounded-xl font-bold uppercase text-sm hover:bg-red-700 transition-colors shadow-md shadow-red-100 italic">
                                    Deploy All Units
                                 </button>
                                 <button className="w-full py-4 bg-white text-gray-950 border border-gray-200 rounded-xl font-bold uppercase text-sm hover:bg-gray-50 transition-colors">
                                    Notify Nearby Hospitals
                                 </button>
                              </div>
                           </div>
                           
                           {/* Right: Status */}
                           <div className="space-y-6">
                              <div className="flex items-center gap-2 mb-2">
                                 <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                 <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest">Network Status</h4>
                              </div>
                              <div className="space-y-4">
                                 {[
                                    { label: 'Broadcasting SOS', status: 'Active', color: 'text-green-600' },
                                    { label: 'Satellite Link', status: 'Encrypted', color: 'text-green-600' },
                                    { label: 'Local Grid', status: 'Reached', color: 'text-blue-600' },
                                    { label: 'Authorities', status: 'Notified', color: 'text-blue-600' }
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
                             Deactivate SOS Protocol
                           </button>
                        </div>
                     </div>
                  )}
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Sub-render functions ---

const renderDashboard = (setActiveTab: (tab: string) => void) => (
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

           <div className="mt-8 flex justify-between items-end">
             <div>
                <h4 className="text-4xl font-black text-blue-950 tracking-tighter italic">Tactical Map</h4>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                   Active Domain: India Region
                </div>
             </div>
             <button 
                onClick={() => setActiveTab('map')}
                className="px-6 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm"
             >
                Expand Network
             </button>
          </div>
          <div className="relative rounded-[40px] overflow-hidden group shadow-2xl shadow-blue-900/10 mt-4">
             <img 
               src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&q=80&w=2000" 
               className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-1000" 
               alt="India Tactical View" 
             />
             <div className="absolute inset-0 bg-blue-950/30 group-hover:bg-blue-950/40 transition-all flex flex-col items-center justify-center backdrop-blur-[1px]">
                <div className="bg-white/10 backdrop-blur-3xl p-8 rounded-[48px] border border-white/20 text-center shadow-2xl">
                   <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.5em] mb-4">Real-time Unit Tracking</p>
                   <h3 className="text-5xl font-black text-white italic tracking-tighter">14 ACTIVE AMBULANCES</h3>
                   <div className="flex justify-center gap-8 mt-6">
                      <div className="text-center">
                         <p className="text-[8px] font-black text-blue-200 uppercase mb-1">DELHI</p>
                         <p className="text-lg font-black text-white">04</p>
                      </div>
                      <div className="text-center">
                         <p className="text-[8px] font-black text-blue-200 uppercase mb-1">MUMBAI</p>
                         <p className="text-lg font-black text-white">06</p>
                      </div>
                      <div className="text-center">
                         <p className="text-[8px] font-black text-blue-200 uppercase mb-1">BENGALURU</p>
                         <p className="text-lg font-black text-white">04</p>
                      </div>
                   </div>
                </div>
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
    { id: 'MED-DL-01', x: '45%', y: '25%', status: 'EN ROUTE', type: 'Trauma', speed: '64 km/h', zone: 'New Delhi' },
    { id: 'MED-MH-44', x: '25%', y: '55%', status: 'ON SITE', type: 'Cardiac', speed: '0 km/h', zone: 'Mumbai' },
    { id: 'MED-KA-09', x: '35%', y: '75%', status: 'EN ROUTE', type: 'Pediatric', speed: '82 km/h', zone: 'Bengaluru' },
  ];

  const hospitals = [
    { name: 'AIIMS Delhi', x: '48%', y: '22%' },
    { name: 'Apollo Mumbai', x: '22%', y: '58%' },
    { name: 'Manipal Bengaluru', x: '38%', y: '78%' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-[calc(100vh-160px)] bg-[#050B18] rounded-[48px] shadow-2xl border border-blue-900/30 relative overflow-hidden group"
    >
      {/* India Map Simulation Background */}
      <div className="absolute inset-0 bg-[#050B18]">
         <div className="absolute inset-0 opacity-10 pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '30px 30px' }} 
         />
         {/* Simple Path Representation of India Coastline/Boundaries for Tactical Feel */}
         <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" viewBox="0 0 1000 1000">
            <path d="M450,150 L550,150 L650,300 L600,600 L500,850 L400,600 L350,300 Z" fill="none" stroke="#3B82F6" strokeWidth="2" />
         </svg>
      </div>

      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 bg-blue-900/40 backdrop-blur-xl px-8 py-3 rounded-2xl border border-blue-500/30 text-center">
         <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-1">Tactical Operations Center</p>
         <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">Northern India Sector-A4</h3>
      </div>

      {/* Hospital Markers */}
      {hospitals.map((h, i) => (
        <div key={i} className="absolute z-10" style={{ left: h.x, top: h.y }}>
           <div className="relative">
              <div className="w-5 h-5 bg-blue-500 rounded-sm rotate-45 border-2 border-white shadow-[0_0_20px_rgba(59,130,246,0.8)]" />
              <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-950/80 backdrop-blur-md px-4 py-1.5 rounded-lg border border-blue-500/30">
                 <p className="text-[10px] font-black text-blue-100 uppercase tracking-tighter">{h.name}</p>
                 <p className="text-[8px] font-bold text-blue-400 uppercase">Operational</p>
              </div>
           </div>
        </div>
      ))}

      {/* Trajectories */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        <motion.path 
          d="M 450 250 Q 300 400 250 550" 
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
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 border-white shadow-2xl ${unit.status === 'EN ROUTE' ? 'bg-red-600 animate-pulse' : 'bg-green-600'}`}>
                 <Truck size={18} className="text-white" />
              </div>
              
              {/* Unit Tag */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[9px] font-black text-white whitespace-nowrap opacity-0 group-hover/unit:opacity-100 transition-all uppercase shadow-2xl">
                 {unit.id} • {unit.zone}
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
            className="absolute top-8 left-8 w-80 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 text-white z-30 shadow-2xl shadow-black/50"
          >
             <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
                <div>
                   <h3 className="text-2xl font-black italic tracking-tighter">Tactical HUD</h3>
                   <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{selectedUnit.id} / Sector {selectedUnit.zone}</p>
                </div>
                <button onClick={() => setSelectedUnit(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-red-500">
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
                      <p className="text-[8px] font-bold text-gray-500 uppercase mb-1">Velocity</p>
                      <p className="text-xs font-black text-white uppercase tracking-widest">{selectedUnit.speed}</p>
                   </div>
                </div>

                <div className="bg-blue-600/10 p-6 rounded-[32px] border border-blue-500/20">
                   <p className="text-[8px] font-bold text-blue-400 uppercase mb-4 tracking-[0.2em]">Payload Logistics</p>
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
                         <Activity className="text-blue-500" size={20} />
                      </div>
                      <div>
                         <p className="text-sm font-black">{selectedUnit.type} Ready</p>
                         <p className="text-[10px] font-bold text-gray-400 uppercase">Priority: Tactical</p>
                      </div>
                   </div>
                </div>
                
                <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20">
                   Establish Direct Comms
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Controls */}
      <div className="absolute bottom-8 right-8 flex flex-col gap-4 z-30">
         <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex flex-col gap-2">
            <button className="w-12 h-12 flex items-center justify-center hover:bg-blue-600 rounded-xl text-blue-400 hover:text-white transition-all border border-transparent hover:border-blue-500/50"><Search size={20}/></button>
            <button className="w-12 h-12 flex items-center justify-center hover:bg-blue-600 rounded-xl text-blue-400 hover:text-white transition-all border border-transparent hover:border-blue-500/50"><MapIcon size={20}/></button>
            <button className="w-12 h-12 flex items-center justify-center hover:bg-blue-600 rounded-xl text-blue-400 hover:text-white transition-all border border-transparent hover:border-blue-500/50"><Settings size={20}/></button>
         </div>
      </div>

      {/* Decorative Compass */}
      <div className="absolute bottom-8 left-8 opacity-20 pointer-events-none">
         <div className="w-14 h-14 rounded-full border border-blue-500 flex items-center justify-center">
            <div className="w-0.5 h-8 bg-blue-500 -mt-4" />
            <div className="absolute text-[10px] font-black text-blue-500 -top-3">N</div>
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

const renderDispatch = (activeDispatchUnit: any, setActiveDispatchUnit: any) => {
  const dispatchUnits = [
    { id: 'UNIT_MED_401', sector: 'Sector 2', eta: '4M 12S', status: 'In Transit', frequency: '144.52 MHz', coords: '34.05°N, 118.24°W' },
    { id: 'UNIT_MED_402', sector: 'Sector 4', eta: '6M 32S', status: 'Approaching', frequency: '144.58 MHz', coords: '34.08°N, 118.29°W' },
    { id: 'UNIT_MED_403', sector: 'Sector 6', eta: '2M 10S', status: 'Responding', frequency: '144.60 MHz', coords: '34.12°N, 118.31°W' },
    { id: 'UNIT_MED_404', sector: 'Sector 8', eta: '8M 45S', status: 'Stationary', frequency: '144.62 MHz', coords: '34.15°N, 118.34°W' },
    { id: 'UNIT_MED_405', sector: 'Sector 10', eta: '1M 20S', status: 'Live Transfer', frequency: '144.68 MHz', coords: '34.19°N, 118.38°W' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto pb-20"
    >
       <div className="flex justify-between items-end mb-12 border-b border-gray-200/60 pb-8">
          <div>
            <h2 className="text-4xl font-black text-[#1E293B] tracking-tight uppercase mb-2">Tactical Dispatch</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
              Real-time Field Operations Monitor
            </p>
          </div>
          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">System Load</p>
                <p className="text-sm font-black text-slate-600 font-mono italic">OPTIMAL (14.2ms)</p>
             </div>
             <div className="w-[1px] h-10 bg-slate-200" />
             <div className="bg-slate-900 px-6 py-2.5 rounded-xl border border-slate-800 shadow-xl">
                <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                   <Activity size={12} className="text-blue-400" />
                   Comm-Link: Secured
                </span>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 gap-4">
          {dispatchUnits.map((unit) => (
             <motion.div 
                key={unit.id}
                whileHover={{ x: 8 }}
                className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex items-center justify-between group transition-all hover:bg-slate-50/50 hover:border-blue-200"
             >
                <div className="flex items-center gap-8">
                   <div className="relative">
                      <div className="w-16 h-16 bg-slate-50 rounded-[24px] flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-inner">
                         <Truck size={28} strokeWidth={1.5} />
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm">
                         <div className={`w-2 h-2 rounded-full ${unit.id === 'UNIT_MED_405' ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`} />
                      </div>
                   </div>
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-black text-[#0F172A] text-xl tracking-tighter uppercase font-mono">{unit.id}</h4>
                        <span className="text-[8px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded tracking-widest uppercase">{unit.coords}</span>
                      </div>
                      <div className="flex items-center gap-6">
                         <div className="flex items-center gap-2">
                            <div className="w-1 h-1 bg-blue-500 rounded-full" />
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{unit.status}</p>
                         </div>
                         <div className="flex items-center gap-2">
                            <div className="w-1 h-1 bg-slate-300 rounded-full" />
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">ETA {unit.eta}</p>
                         </div>
                      </div>
                   </div>
                </div>
                
                <button 
                  onClick={() => setActiveDispatchUnit(unit)}
                  className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-blue-600 hover:shadow-xl hover:shadow-blue-200 transition-all active:scale-95"
                >
                   Direct Contact
                </button>
             </motion.div>
          ))}
       </div>

       {/* Communication Overlay */}
       <AnimatePresence>
          {activeDispatchUnit && (
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-[#0F172A]/80 backdrop-blur-md flex items-center justify-center p-6"
             >
                <motion.div 
                   initial={{ scale: 0.98, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   className="max-w-2xl w-full bg-white rounded-[48px] shadow-2xl relative overflow-hidden ring-1 ring-slate-200"
                >
                   {/* Technical Header */}
                   <div className="bg-slate-900 p-12 text-white relative overflow-hidden">
                      <div className="relative z-10 flex items-center justify-between">
                         <div className="flex items-center gap-6">
                            <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center border border-blue-500/30 group">
                               <Activity size={36} className="text-blue-400 group-hover:scale-110 transition-transform" />
                            </div>
                            <div>
                               <div className="flex items-center gap-2 mb-1">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" />
                                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">Live Feed Active</p>
                               </div>
                               <h3 className="text-4xl font-black italic tracking-tighter uppercase font-mono">{activeDispatchUnit.id}</h3>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Transmission Root</p>
                            <p className="text-sm font-black text-slate-200 italic">SECURE_CHANNEL_B7</p>
                         </div>
                      </div>
                      
                      {/* Background Visualizer */}
                      <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none text-blue-500">
                         <Settings size={200} className="animate-[spin_12s_linear_infinity]" />
                      </div>
                   </div>

                   <div className="p-12 pb-16 space-y-10">
                      <div className="grid grid-cols-3 gap-6">
                         <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Signal</p>
                            <div className="flex items-end gap-1 mb-1 h-3">
                               {[1, 2, 3, 4, 5].map(i => <div key={i} className={`w-1 rounded-full ${i <= 4 ? 'bg-blue-500' : 'bg-slate-200'}`} style={{ height: `${i*20}%` }} />)}
                            </div>
                            <p className="text-[11px] font-black text-slate-900 uppercase">92% Strength</p>
                         </div>
                         <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Encryption</p>
                            <ShieldAlert size={14} className="text-blue-600 mb-1" />
                            <p className="text-[11px] font-black text-slate-900 uppercase">AES-256 Bit</p>
                         </div>
                         <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                            <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Frequency</p>
                            <p className="text-[11px] font-black text-blue-600 uppercase font-mono mt-4 tracking-tighter">{activeDispatchUnit.frequency}</p>
                         </div>
                      </div>

                      {/* Technical Simulation Block */}
                      <div className="bg-slate-900 rounded-[32px] p-8 border border-slate-800 shadow-inner relative group">
                         <div className="flex justify-between items-center mb-6">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                               <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                               Incoming Metadata Stream
                            </p>
                            <p className="text-[10px] font-mono text-slate-500">PKT_RCV: 1422 / LOSS: 0.0%</p>
                         </div>
                         
                         <div className="space-y-4">
                            <div className="flex items-center gap-4">
                               <div className="h-[1px] flex-1 bg-gradient-to-r from-blue-500/50 to-transparent" />
                               <div className="flex gap-1 h-4 items-center">
                                  {[...Array(12)].map((_, i) => (
                                     <motion.div 
                                        key={i}
                                        animate={{ height: [4, 16, 4], opacity: [0.3, 1, 0.3] }}
                                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                                        className="w-[2px] bg-blue-400"
                                     />
                                  ))}
                               </div>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 font-mono tracking-tighter italic">
                               {">"} LATENCY ADAPTIVE PROTOCOL ENGAGED...
                            </p>
                         </div>
                      </div>

                      <div className="flex gap-6 mt-4">
                         <button className="flex-1 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase text-xs tracking-widest shadow-2xl shadow-blue-100 hover:bg-blue-700 hover:scale-[1.02] transition-all active:scale-95">
                            Send Tactical Instruction
                         </button>
                         <button 
                           onClick={() => setActiveDispatchUnit(null)}
                           className="px-12 py-5 bg-slate-950 text-white rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200"
                         >
                            Close
                         </button>
                      </div>
                   </div>
                </motion.div>
             </motion.div>
          )}
       </AnimatePresence>
    </motion.div>
  );
};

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
                        <span className="text-sm font-black text-blue-900">Oct 2023</span>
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
                        <span className="text-sm font-bold">Last Login: 12m ago</span>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-blue-900 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl">
               <div className="relative z-10">
                  <h3 className="text-2xl font-black italic tracking-tighter mb-4 uppercase">Administrator Signature Key</h3>
                  <div className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/10 font-mono text-sm break-all opacity-80">
                     MR_SIG_2024_0X8822FF99AABBCC_{userData.name.split(' ').pop().toUpperCase()}_{userData.name.split(' ')[0].toUpperCase()}
                  </div>
                  <p className="mt-4 text-xs font-bold text-blue-200 uppercase tracking-widest">Encrypted via MediRush Quantum Protocol</p>
               </div>
               <div className="absolute top-0 right-0 p-8 opacity-10"><ShieldCircle size={120}/></div>
            </div>
         </div>
      </div>
   </motion.div>
);

const renderSettings = (
  isAiEnabled: boolean, 
  setIsAiEnabled: any, 
  isAutoDispatchEnabled: boolean, 
  setIsAutoDispatchEnabled: any,
  isLockdownActive: boolean,
  setIsLockdownActive: any
) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="max-w-4xl"
  >
     <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase mb-10">Control Panel Settings</h2>
     <div className="space-y-8">
        <section className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
           <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-10">System Configuration</h3>
           <div className="space-y-10">
              <div className="flex items-center justify-between p-4 border-b border-gray-50 pb-8">
                 <div className="max-w-md">
                    <p className="font-black text-blue-900 uppercase tracking-tight mb-1">AI Predictive Analytics</p>
                    <p className="text-xs text-gray-400 font-bold">Enable machine learning models to forecast future emergency hotspots and optimize resource distribution.</p>
                 </div>
                 <button 
                  onClick={() => setIsAiEnabled(!isAiEnabled)}
                  className={`w-14 h-7 rounded-full transition-all flex items-center px-1 ${isAiEnabled ? 'bg-blue-600 justify-end' : 'bg-gray-200 justify-start'}`}
                 >
                    <motion.div layout className="w-5 h-5 bg-white rounded-full shadow-md" />
                 </button>
              </div>
              <div className="flex items-center justify-between p-4 pb-8">
                 <div className="max-w-md">
                    <p className="font-black text-blue-900 uppercase tracking-tight mb-1">SOS Auto-Dispatch</p>
                    <p className="text-xs text-gray-400 font-bold">Automatically assign the nearest available medical unit to critical SOS alerts without manual approval.</p>
                 </div>
                 <button 
                  onClick={() => setIsAutoDispatchEnabled(!isAutoDispatchEnabled)}
                  className={`w-14 h-7 rounded-full transition-all flex items-center px-1 ${isAutoDispatchEnabled ? 'bg-blue-600 justify-end' : 'bg-gray-200 justify-start'}`}
                 >
                    <motion.div layout className="w-5 h-5 bg-white rounded-full shadow-md" />
                 </button>
              </div>
           </div>
        </section>
        
        <button 
           onClick={() => setIsLockdownActive(true)}
           className="w-full py-6 bg-red-600 text-white rounded-[32px] font-black uppercase tracking-wider shadow-2xl shadow-red-100 hover:bg-gray-950 transition-all active:scale-95"
        >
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

export default AdminDashboard;
