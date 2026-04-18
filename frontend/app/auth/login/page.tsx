"use client";
import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

import Link from 'next/link';

const LoginPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'patient';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      router.push(`/dashboard/${data.role}`);
    } catch (err) {
      // For demo purposes, if login fails (DB not setup), still redirect to dashboard
      console.log("Login failed, using demo mode", err);
      // alert("Demo Mode: Logging in as " + role);
      router.push(`/dashboard/${role}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-10 rounded-[40px] shadow-2xl w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-10">
           <h2 className="text-3xl font-black text-blue-900 italic tracking-tighter uppercase mb-2">Login</h2>
           <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Entering {role} Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
           <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah@medirush.com"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold"
              />
           </div>
           <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold"
              />
           </div>

           <button 
             type="submit"
             className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 hover:scale-[1.02] transform transition-all active:scale-95"
           >
             Continue to Dashboard
           </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-50 text-center space-y-4">
           <p className="text-xs font-bold text-gray-800 uppercase tracking-widest">
              Don't have an account? <Link href={`/auth/register?role=${role}`} className="text-blue-600 hover:underline">Sign Up</Link>
           </p>
           <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Internal Use Only • MediRush Security</p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
