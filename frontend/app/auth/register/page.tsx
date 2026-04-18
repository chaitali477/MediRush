"use client";
import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Heart, ShieldPlus, User, Phone, Mail, Lock, Plus, X } from 'lucide-react';

const RegisterPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'patient';
  const { login } = useAuth();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: role,
    medicalRecord: {
      bloodGroup: '',
      chronicConditions: [] as string[],
      allergies: [] as string[],
      emergencyContact: {
        name: '',
        phone: ''
      }
    }
  });

  const [currentCondition, setCurrentCondition] = useState('');
  const [currentAllergy, setCurrentAllergy] = useState('');

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMedicalChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      medicalRecord: { ...prev.medicalRecord, [field]: value }
    }));
  };

  const handleEmergencyChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      medicalRecord: {
        ...prev.medicalRecord,
        emergencyContact: { ...prev.medicalRecord.emergencyContact, [field]: value }
      }
    }));
  };

  const addItem = (field: 'chronicConditions' | 'allergies', value: string, setter: any) => {
    if (!value) return;
    setFormData(prev => ({
      ...prev,
      medicalRecord: {
        ...prev.medicalRecord,
        [field]: [...prev.medicalRecord[field], value]
      }
    }));
    setter('');
  };

  const removeItem = (field: 'chronicConditions' | 'allergies', index: number) => {
    setFormData(prev => ({
      ...prev,
      medicalRecord: {
        ...prev.medicalRecord,
        [field]: prev.medicalRecord[field].filter((_, i) => i !== index)
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', formData);
      login(data);
      router.push(`/dashboard/${data.role}`);
    } catch (err) {
      console.error("Registration failed", err);
      // For demo purposes, redirect anyway
      router.push(`/dashboard/${role}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[48px] shadow-2xl w-full max-w-4xl overflow-hidden border border-gray-100 flex flex-col md:flex-row"
      >
        {/* Left Side: Branding */}
        <div className="md:w-1/3 bg-blue-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
           <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8">
                 <Heart className="fill-white" />
              </div>
              <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4">Join<br/>MediRush</h2>
              <p className="text-blue-100 font-medium leading-relaxed">
                 Create your clinical profile for ultra-fast response coordination.
              </p>
           </div>
           
           <div className="relative z-10">
              <div className="flex -space-x-3 mb-6">
                 {[1,2,3].map(i => (
                    <img key={i} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} className="w-10 h-10 rounded-full border-2 border-blue-600" />
                 ))}
                 <div className="w-10 h-10 rounded-full bg-blue-500 border-2 border-blue-600 flex items-center justify-center text-[10px] font-bold">12k+</div>
              </div>
              <p className="text-xs font-bold text-blue-200 uppercase tracking-widest">Active Responders Online</p>
           </div>

           {/* Decorative Blobs */}
           <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-50" />
           <div className="absolute bottom-[-10%] left-[-10%] w-48 h-48 bg-blue-400 rounded-full blur-3xl opacity-30" />
        </div>

        {/* Right Side: Form */}
        <div className="md:w-2/3 p-12 bg-white">
           <div className="mb-10 flex justify-between items-end">
              <div>
                 <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-1">Step {step} of 2</h3>
                 <h2 className="text-3xl font-black text-blue-900 tracking-tighter uppercase">
                    {step === 1 ? 'Primary Details' : 'Medical Record'}
                 </h2>
              </div>
              <div className="flex gap-2">
                 <div className={`h-1.5 w-8 rounded-full transition-all ${step === 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                 <div className={`h-1.5 w-8 rounded-full transition-all ${step === 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
              </div>
           </div>

           <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="wait">
                 {step === 1 ? (
                    <motion.div 
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <InputField label="Full Name" icon={<User size={18}/>} placeholder="John Doe" value={formData.name} onChange={(v: string) => handleInputChange('name', v)} />
                          <InputField label="Email Address" icon={<Mail size={18}/>} placeholder="john@example.com" type="email" value={formData.email} onChange={(v: string) => handleInputChange('email', v)} />
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <InputField label="Mobile Number" icon={<Phone size={18}/>} placeholder="+91 99999 99999" value={formData.phone} onChange={(v: string) => handleInputChange('phone', v)} />
                          <InputField label="Password" icon={<Lock size={18}/>} placeholder="••••••••" type="password" value={formData.password} onChange={(v: string) => handleInputChange('password', v)} />
                       </div>
                       
                       <button 
                         type="button" 
                         onClick={() => setStep(2)}
                         className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 hover:scale-[1.02] transform transition-all flex items-center justify-center gap-3"
                       >
                          Next: Clinical Profile <Heart size={20} />
                       </button>
                    </motion.div>
                 ) : (
                    <motion.div 
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Blood Group */}
                          <div>
                             <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-3 px-1">Blood Group</label>
                             <div className="grid grid-cols-4 gap-2">
                                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                                   <button 
                                     key={bg}
                                     type="button"
                                     onClick={() => handleMedicalChange('bloodGroup', bg)}
                                     className={`py-2 rounded-xl text-xs font-black border transition-all ${
                                       formData.medicalRecord.bloodGroup === bg 
                                       ? 'bg-red-600 text-white border-red-700 shadow-lg shadow-red-100' 
                                       : 'bg-gray-50 text-gray-400 border-gray-100 hover:border-red-200'
                                     }`}
                                   >
                                      {bg}
                                   </button>
                                ))}
                             </div>
                          </div>

                          {/* Emergency Contact */}
                          <div className="space-y-4">
                             <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-3 px-1">Emergency Contact</label>
                             <div className="space-y-2">
                                <input 
                                  placeholder="Contact Name" 
                                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-xs font-bold outline-none"
                                  value={formData.medicalRecord.emergencyContact.name}
                                  onChange={e => handleEmergencyChange('name', e.target.value)}
                                />
                                <input 
                                  placeholder="Contact Phone" 
                                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-xs font-bold outline-none"
                                  value={formData.medicalRecord.emergencyContact.phone}
                                  onChange={e => handleEmergencyChange('phone', e.target.value)}
                                />
                             </div>
                          </div>
                       </div>

                       {/* List Inputs */}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <ListManager 
                            label="Chronic Conditions" 
                            items={formData.medicalRecord.chronicConditions}
                            currentValue={currentCondition}
                            setCurrentValue={setCurrentCondition}
                            onAdd={() => addItem('chronicConditions', currentCondition, setCurrentCondition)}
                            onRemove={(i: number) => removeItem('chronicConditions', i)}
                          />
                          <ListManager 
                            label="Known Allergies" 
                            items={formData.medicalRecord.allergies}
                            currentValue={currentAllergy}
                            setCurrentValue={setCurrentAllergy}
                            onAdd={() => addItem('allergies', currentAllergy, setCurrentAllergy)}
                            onRemove={(i: number) => removeItem('allergies', i)}
                          />
                       </div>

                       <div className="flex gap-4">
                          <button 
                            type="button" 
                            onClick={() => setStep(1)}
                            className="w-1/3 bg-gray-100 text-gray-600 h-16 rounded-2xl font-black uppercase text-sm"
                          >
                             Back
                          </button>
                          <button 
                            type="submit"
                            className="flex-1 bg-red-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-red-100 hover:scale-[1.02] transform transition-all uppercase tracking-tighter"
                          >
                             Complete Strategic Enrollment
                          </button>
                       </div>
                    </motion.div>
                 )}
              </AnimatePresence>
           </form>

           <div className="mt-8 text-center">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                 Already have an account? <Link href={`/auth/login?role=${role}`} className="text-blue-600 hover:underline">Log In</Link>
              </p>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

const InputField = ({ label, icon, placeholder, type = 'text', value, onChange }: any) => (
  <div>
     <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">{label}</label>
     <div className="relative">
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>
        <input 
          type={type} 
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-14 pr-6 text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold"
        />
     </div>
  </div>
);

const ListManager = ({ label, items, currentValue, setCurrentValue, onAdd, onRemove }: any) => (
  <div>
     <label className="block text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-3 px-1">{label}</label>
     <div className="flex gap-2 mb-3">
        <input 
          value={currentValue}
          onChange={e => setCurrentValue(e.target.value)}
          placeholder={`Add ${label.toLowerCase()}...`}
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-xs font-bold outline-none"
        />
        <button 
          type="button" 
          onClick={onAdd}
          className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all"
        >
           <Plus size={20} />
        </button>
     </div>
     <div className="flex flex-wrap gap-2">
        {items.map((item: string, i: number) => (
           <div key={i} className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{item}</span>
              <button type="button" onClick={() => onRemove(i)} className="text-slate-400 hover:text-red-600"><X size={12}/></button>
           </div>
        ))}
     </div>
  </div>
);

export default RegisterPage;
