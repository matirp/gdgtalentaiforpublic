
import React, { useState } from 'react';
import { auth, googleProvider } from '../services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup 
} from 'firebase/auth';
import { dbService } from '../services/dbService';
import { UserRole } from '../types';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('athlete');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let cred;
      if (isLogin) {
        cred = await signInWithEmailAndPassword(auth, email, password);
      } else {
        cred = await createUserWithEmailAndPassword(auth, email, password);
      }
      dbService.login(email, role, cred.user.uid);
    } catch (err: any) {
      console.error(err.code);
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      dbService.login(cred.user.email!, role, cred.user.uid);
    } catch (err: any) {
      setError('Google login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunLocally = () => {
    // Generate a consistent local session
    const localEmail = role === 'coach' ? 'local-coach@talentai.com' : 'local-athlete@talentai.com';
    dbService.login(localEmail, role, `local-mode-${role}`);
    // Force a reload to trigger App.tsx logic to pick up the local session
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-slate-950 relative overflow-hidden">
      {/* Decorative BG Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary opacity-5 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 opacity-5 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-lg bg-white rounded-[3.5rem] shadow-2xl p-14 border border-white/10 relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-950 text-primary rounded-3xl text-4xl mb-8 shadow-glow">
            <span className="material-icons-round">bolt</span>
          </div>
          <h1 className="text-4xl font-black text-slate-950 tracking-tight-extreme uppercase italic leading-none mb-2">TalentAI</h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">
            AI Performance Coach
          </p>
        </div>

        {/* Role Selector */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-10">
          <button 
            onClick={() => setRole('athlete')}
            className={`flex-1 py-4 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all btn-athletic ${role === 'athlete' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Athlete
          </button>
          <button 
            onClick={() => setRole('coach')}
            className={`flex-1 py-4 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all btn-athletic ${role === 'coach' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Coach
          </button>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-black uppercase tracking-wide">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-10">
          <button 
            onClick={handleRunLocally}
            className="w-full bg-slate-900 text-white py-4.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 btn-athletic"
          >
            <span className="material-icons-round mr-3">laptop</span>
            Run Locally (Demo Mode)
          </button>
          
          <div className="relative flex items-center justify-center py-4">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-6 text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] leading-none">OR USE CLOUD AUTH</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white border border-slate-100 text-slate-900 py-4.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm btn-athletic"
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
            </svg>
            Sign in with Google
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-8">
          <div className="space-y-3">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              type="email" required
              className="w-full px-6 py-4.5 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all"
              value={email} onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-3">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <input 
              type="password" required
              className="w-full px-6 py-4.5 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit" disabled={loading}
            className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-primary transition shadow-xl btn-athletic"
          >
            {loading ? 'Processing...' : (isLogin ? `Login as ${role}` : 'Create Account')}
          </button>
        </form>

        <div className="mt-10 text-center">
          <button onClick={() => setIsLogin(!isLogin)} className="text-primary font-black uppercase text-[10px] tracking-widest btn-athletic">
            {isLogin ? "Create new account" : "Back to login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
