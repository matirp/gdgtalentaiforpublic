
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { User } from '../types';

const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setUser(dbService.getUser());
  }, []);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      dbService.updateUser(user);
      setMsg('Profile updated successfully');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Athlete Profile</h1>
        <p className="text-slate-500 font-medium">Manage your physiological data and career focus.</p>
      </header>
      
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-10">
        <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
            <input 
              type="text" 
              value={user.full_name} 
              onChange={e => setUser({...user, full_name: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialization</label>
            <input 
              type="text" 
              value={user.sport} 
              onChange={e => setUser({...user, sport: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Age (Years)</label>
            <input 
              type="number" 
              value={user.age || ''} 
              onChange={e => setUser({...user, age: parseInt(e.target.value) || null})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Biometric Gender</label>
            <select 
              value={user.gender} 
              onChange={e => setUser({...user, gender: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Height (cm)</label>
            <input 
              type="number" 
              value={user.height || ''} 
              onChange={e => setUser({...user, height: parseInt(e.target.value) || null})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Weight (kg)</label>
            <input 
              type="number" 
              value={user.weight || ''} 
              onChange={e => setUser({...user, weight: parseInt(e.target.value) || null})}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-700"
            />
          </div>

          <div className="md:col-span-2 pt-6 flex items-center justify-between">
            <button 
              type="submit" 
              className="bg-primary text-white px-10 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:scale-[1.05] transition-all shadow-xl shadow-primary/20"
            >
              Update Record
            </button>
            {msg && (
              <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest animate-pulse">
                <span className="material-icons-round text-sm">check_circle</span>
                {msg}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
