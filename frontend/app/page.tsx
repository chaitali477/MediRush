"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Truck, Hospital, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

const roles = [
  {
    title: 'Patient/User',
    desc: 'Emergency SOS & Live Tracking',
    icon: <Heart className="w-8 h-8 text-red-500" />,
    link: '/auth/login?role=patient',
    color: 'bg-red-50'
  },
  {
    title: 'Ambulance Driver',
    desc: 'Tactical Dispatch & Smart Navigation',
    icon: <Truck className="w-8 h-8 text-blue-500" />,
    link: '/auth/login?role=driver',
    color: 'bg-blue-50'
  },
  {
    title: 'Hospital Control',
    desc: 'Resource Management & Bed Availability',
    icon: <Hospital className="w-8 h-8 text-blue-600" />,
    link: '/auth/login?role=hospital',
    color: 'bg-blue-50'
  },
  {
    title: 'City Admin',
    desc: 'Global Monitoring & Analytics',
    icon: <ShieldCheck className="w-8 h-8 text-gray-600" />,
    link: '/auth/login?role=admin',
    color: 'bg-gray-100'
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F0F4F8] flex flex-col items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-blue-900 text-sm font-bold mb-4 tracking-widest uppercase">MediRush 2.0</h1>
        <h2 className="text-5xl font-extrabold text-[#0D3B66] mb-4">
          MediRush 2.0: <span className="text-blue-600">Intelligent</span><br />
          Emergency Response
        </h2>
        <p className="text-lg text-gray-600">
          Select your portal to continue. Real-time medical logistics at your fingertips.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full">
        {roles.map((role, idx) => (
          <Link href={role.link} key={idx}>
            <motion.div
              whileHover={{ scale: 1.05, translateY: -5 }}
              className="h-full bg-white rounded-3xl p-8 border-2 border-dashed border-blue-200 shadow-xl flex flex-col items-center text-center cursor-pointer group hover:border-blue-500 transition-all"
            >
              <div className={`p-4 rounded-2xl ${role.color} mb-6 group-hover:scale-110 transition-transform`}>
                {role.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{role.title}</h3>
              <p className="text-sm text-gray-500 mb-6">{role.desc}</p>
              <div className="mt-auto text-blue-600 font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                ENTER PORTAL →
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      <Link href="/auth/login?role=admin">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="mt-12 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-blue-200"
        >
          Secure System Login
        </motion.button>
      </Link>

      <div className="mt-8 flex gap-8 text-xs font-bold text-gray-400 uppercase tracking-widest">
        <span>Privacy Policy</span>
        <span>Security Audit</span>
        <span>Help Center</span>
      </div>

      {/* High-Urgency Floating SOS Button */}
      <div className="fixed bottom-10 right-10 z-[100]">
        <Link href="/dashboard/patient?auto_sos=true">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="group relative flex items-center gap-4 bg-red-600 p-2 rounded-full shadow-2xl shadow-red-500/50 border-4 border-white"
          >
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-red-600 shadow-inner group-hover:rotate-12 transition-transform">
               <Heart className="w-10 h-10 fill-red-600" />
            </div>
            <div className="pr-8 text-left py-2">
               <p className="text-white text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1 leading-none">Emergency</p>
               <h3 className="text-white text-3xl font-black italic uppercase tracking-tighter leading-none">SOS</h3>
            </div>
            
            {/* Pulsing Alarm Effect */}
            <motion.div 
               animate={{ scale: [1, 1.4], opacity: [0.3, 0] }}
               transition={{ duration: 1.5, repeat: Infinity }}
               className="absolute inset-0 bg-red-600 rounded-full -z-10"
            />
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
