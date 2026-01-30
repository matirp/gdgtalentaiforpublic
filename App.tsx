
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './services/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import Sidebar from './components/Header';
import Dashboard from './pages/Dashboard';
import AssessmentPage from './pages/AssessmentPage';
import Profile from './pages/Profile';
import AuthPage from './pages/AuthPage';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [localUser, setLocalUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for a saved local session immediately
    const savedUser = dbService.getUser();
    if (savedUser) {
      setLocalUser(savedUser);
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      if (currentUser) {
        // If logged in via Firebase, update local user state as well
        setLocalUser(dbService.getUser());
      } else {
        // Re-check local storage if Firebase log out happens
        setLocalUser(dbService.getUser());
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const activeUser = firebaseUser || localUser;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Warming Up...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-background text-slate-800">
        {!activeUser ? (
          <div className="w-full">
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<Navigate to="/auth" />} />
            </Routes>
          </div>
        ) : (
          <>
            <Sidebar />
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
              <header className="flex items-center justify-between p-8 bg-background/80 backdrop-blur-sm z-40 shrink-0">
                <div className="relative w-96">
                  <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                  <input 
                    className="w-full bg-white border-none rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary shadow-sm" 
                    placeholder="Search drills, history, or metrics..." 
                    type="text"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <button className="w-11 h-11 flex items-center justify-center bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all border border-slate-100 text-slate-500">
                    <span className="material-icons-round">notifications</span>
                  </button>
                  <div className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-2xl shadow-sm border border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs uppercase">
                      {activeUser.email?.charAt(0)}
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className="text-[11px] font-black text-slate-900 leading-none mb-1">
                        {activeUser.role === 'coach' ? 'Pro Scout' : 'Athlete'}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium leading-none">{activeUser.email}</p>
                    </div>
                  </div>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-0">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/assessment" element={<AssessmentPage />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </div>
            </main>
          </>
        )}
      </div>
    </HashRouter>
  );
};

export default App;
