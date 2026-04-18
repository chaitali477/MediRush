"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { User, Phone, Mail, ShieldPulse, Heart, Truck, Hospital, Power, Edit3, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

const ProfilePage = () => {
    const { user, login, logout, loading } = useAuth();
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/auth/login');
        } else if (user) {
            setFormData(user);
        }
    }, [user, loading, router]);

    const handleSave = async () => {
        try {
            const { data } = await api.put(`/users/${user._id}`, formData);
            login(data); // Update context
            setIsEditing(false);
        } catch (err) {
            console.error("Failed to update profile", err);
            // Fallback for demo
            setIsEditing(false);
        }
    };

    if (loading || !formData) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans">
            <div className="max-w-4xl mx-auto">
                {/* Navigation */}
                <div className="flex justify-between items-center mb-10">
                    <button 
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold uppercase text-[10px] tracking-widest transition-colors"
                    >
                        <ArrowLeft size={16} /> Back to Command
                    </button>
                    <button 
                        onClick={() => { logout(); router.push('/'); }}
                        className="flex items-center gap-2 bg-red-50 text-red-600 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                    >
                        <Power size={14} /> System Logout
                    </button>
                </div>

                {/* Hero Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[48px] shadow-2xl overflow-hidden border border-slate-100 mb-8"
                >
                    <div className="h-48 bg-gradient-to-r from-blue-600 to-blue-400 relative">
                        <div className="absolute -bottom-16 left-12 p-3 bg-white rounded-[40px] shadow-2xl">
                            <div className="w-32 h-32 bg-slate-100 rounded-[32px] flex items-center justify-center overflow-hidden">
                                <img 
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
                                    className="w-full h-full object-cover" 
                                    alt="Avatar" 
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 px-12 pb-12">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase mb-1">{user.name}</h2>
                                <p className="text-blue-600 font-black uppercase text-xs tracking-[0.2em] flex items-center gap-2">
                                    {getRoleIcon(user.role)} {user.role} Authority
                                </p>
                            </div>
                            <button 
                                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                                className={`px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl ${
                                    isEditing ? 'bg-green-600 text-white shadow-green-100' : 'bg-slate-900 text-white shadow-slate-200 hover:scale-105'
                                }`}
                            >
                                {isEditing ? 'Commit Changes' : 'Modify Profile'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <ProfileField label="Email Identity" icon={<Mail size={18}/>} value={formData.email} onChange={v => setFormData({...formData, email: v})} editing={isEditing} />
                            <ProfileField label="Tactical Phone" icon={<Phone size={18}/>} value={formData.phone} onChange={v => setFormData({...formData, phone: v})} editing={isEditing} />
                        </div>
                    </div>
                </motion.div>

                {/* Role Specific Section */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    {user.role === 'patient' && <PatientSection data={formData} update={setFormData} editing={isEditing} />}
                    {user.role === 'driver' && <DriverSection data={formData} update={setFormData} editing={isEditing} />}
                    {user.role === 'hospital' && <HospitalSection data={formData} update={setFormData} editing={isEditing} />}
                    {user.role === 'admin' && <AdminSection data={formData} update={setFormData} editing={isEditing} />}
                </motion.div>
            </div>
        </div>
    );
};

const getRoleIcon = (role: string) => {
    switch(role) {
        case 'patient': return <ShieldPulse size={16} />;
        case 'driver': return <Truck size={16} />;
        case 'hospital': return <Hospital size={16} />;
        default: return <User size={16} />;
    }
}

const ProfileField = ({ label, icon, value, onChange, editing }: any) => (
    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{label}</label>
        <div className="flex items-center gap-4">
            <div className="text-blue-600 opacity-40">{icon}</div>
            {editing ? (
                <input 
                    className="bg-white border border-blue-200 rounded-xl px-4 py-2 text-sm font-bold w-full outline-none focus:ring-2 focus:ring-blue-100"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                />
            ) : (
                <span className="text-sm font-black text-slate-800">{value}</span>
            )}
        </div>
    </div>
);

const PatientSection = ({ data, update, editing }: any) => (
    <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-8">
            <Heart className="text-red-500 fill-red-500" size={24} />
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Clinical Metadata</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-red-50/50 rounded-3xl border border-red-100">
                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Blood Group</p>
                {editing ? (
                    <input className="bg-white border border-red-200 rounded-xl px-4 py-2 text-lg font-black w-full" value={data.medicalRecord?.bloodGroup} onChange={e => update({...data, medicalRecord: {...data.medicalRecord, bloodGroup: e.target.value}})} />
                ) : (
                    <p className="text-2xl font-black text-red-600">{data.medicalRecord?.bloodGroup || 'Not Set'}</p>
                )}
            </div>

            <div className="space-y-4">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Emergency Liaison</p>
               <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-800">{data.medicalRecord?.emergencyContact?.name || 'Jane Doe'}</p>
                  <p className="text-xs font-bold text-slate-400 tracking-wider">{data.medicalRecord?.emergencyContact?.phone || '99999 99999'}</p>
               </div>
            </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Chronic Conditions</p>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {data.medicalRecord?.chronicConditions?.map((c: string, i: number) => (
                        <span key={i} className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 uppercase tracking-tight">{c}</span>
                    )) || <span className="text-slate-300 italic">No conditions recorded</span>}
                </div>
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Known Allergies</p>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {data.medicalRecord?.allergies?.map((a: string, i: number) => (
                        <span key={i} className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg border border-orange-100 uppercase tracking-tight">{a}</span>
                    )) || <span className="text-slate-300 italic">No allergies recorded</span>}
                </div>
            </div>
        </div>
    </div>
);

const DriverSection = ({ data, update, editing }: any) => (
    <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-8">
            <Truck className="text-blue-600" size={24} />
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Operational Clearance</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Unit Assignment</p>
                <p className="text-lg font-black text-blue-600 uppercase">DL-911-EMER</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">License Expiry</p>
                <p className="text-lg font-black text-slate-800 uppercase">Oct 2028</p>
            </div>
            <div className="p-6 bg-green-50 rounded-3xl border border-green-100">
                <p className="text-[10px] font-black text-green-400 uppercase tracking-widest mb-1">Status</p>
                <p className="text-lg font-black text-green-600 uppercase italic underline">Active Duty</p>
            </div>
        </div>
    </div>
);

const HospitalSection = ({ data }: any) => (
    <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-8">
            <Hospital className="text-blue-600" size={24} />
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Facility Authority</h3>
        </div>
        <div className="bg-blue-900 rounded-3xl p-8 text-white">
            <p className="text-xs font-bold text-blue-200 uppercase tracking-widest mb-2">Command Center</p>
            <h4 className="text-3xl font-black italic tracking-tighter mb-4">Ruby Hall Strategic Unit</h4>
            <div className="flex gap-4">
                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10 text-[10px] font-bold uppercase tracking-widest">Level 4 Clearance</div>
                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10 text-[10px] font-bold uppercase tracking-widest">Strategic Lockdown Proxy</div>
            </div>
        </div>
    </div>
);

const AdminSection = ({ data }: any) => (
    <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-8">
            <ShieldPulse className="text-slate-900" size={24} />
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Administrative Override</h3>
        </div>
        <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Global Access Key</p>
                <p className="text-sm font-mono opacity-60 break-all mb-4">MR_ADMIN_ROOT_0X5544CCBB_SARAH_WEST</p>
                <button className="px-6 py-2 bg-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-900/50">Regenerate Master Key</button>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none"><ShieldPulse size={120} /></div>
        </div>
    </div>
);

export default ProfilePage;
