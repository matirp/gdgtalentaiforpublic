
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { dbService } from '../services/dbService';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const user = dbService.getUser();
  
  const athleteLinks = [
    { name: 'Dashboard', path: '/', icon: 'dashboard' },
    { name: 'Drill Room', path: '/assessment', icon: 'fitness_center' },
    { name: 'Athlete Profile', path: '/profile', icon: 'person' }
  ];

  const coachLinks = [
    { name: 'Scouting HUD', path: '/', icon: 'radar' },
    { name: 'Team Roster', path: '/athletes', icon: 'groups' },
    { name: 'Elite Analytics', path: '/analytics', icon: 'insights' }
  ];

  const navLinks = user?.role === 'coach' ? coachLinks : athleteLinks;

  const handleLogout = async () => {
    try {
      localStorage.removeItem('talentai_current_user');
      await signOut(auth);
      window.location.hash = '#/auth';
      window.location.reload();
    } catch (err) {
      console.error("Error signing out:", err);
      window.location.reload();
    }
  };

  return (
    <aside className="w-72 flex-shrink-0 bg-white border-r border-slate-100 flex flex-col p-8 h-screen sticky top-0">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-11 h-11 bg-slate-950 rounded-2xl flex items-center justify-center text-primary shadow-glow">
          <span className="material-icons-round text-2xl">bolt</span>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tighter text-slate-900 leading-none">TalentAI</h1>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1">High-Perf Hub</p>
        </div>
      </div>

      <nav className="flex-1 space-y-10">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-2">
            Operations
          </p>
          <ul className="space-y-2">
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all btn-athletic ${
                    location.pathname === link.path
                      ? 'bg-primary text-white shadow-glow'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="material-icons-round text-xl">{link.icon}</span>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-2">Systems</p>
          <ul className="space-y-2">
            <li>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3.5 text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all font-bold text-sm text-left btn-athletic"
              >
                <span className="material-icons-round text-xl">logout</span>
                Secure Sign Out
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <div className="mt-auto bg-slate-950 p-6 rounded-3xl relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
             <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
             <p className="text-xs font-black text-white uppercase tracking-widest">
                {user?.role === 'coach' ? 'Pro Scout' : 'Elite Athlete'}
             </p>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mb-4 leading-relaxed">
            {user?.role === 'coach' ? 'Accessing biomechanical datasets' : 'Real-time performance tracking active'}
          </p>
          <button className="w-full bg-white text-slate-950 text-[11px] font-black py-2.5 rounded-xl btn-athletic">
            Account Plan
          </button>
        </div>
        <span className="material-icons-round absolute -right-6 -bottom-6 text-9xl opacity-10 text-white group-hover:scale-110 transition-transform">star</span>
      </div>
    </aside>
  );
};

export default Sidebar;
