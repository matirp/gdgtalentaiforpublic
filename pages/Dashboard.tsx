
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dbService } from '../services/dbService';
import { User, Assessment, DrillType } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [athletes, setAthletes] = useState<User[]>([]);
  const [records, setRecords] = useState<Assessment[]>([]);

  useEffect(() => {
    const user = dbService.getUser();
    setCurrentUser(user);
    if (user?.role === 'coach') {
      const allAthletes = dbService.getAllAthletes();
      const allAssessments = dbService.getAssessments(); 
      setAthletes(allAthletes);
      setAssessments(allAssessments);
    } else {
      const personalAssessments = dbService.getAssessments(); 
      setAssessments(personalAssessments);
      setRecords(dbService.getAllRecords());
    }
  }, []);

  const getDrillIcon = (drill: string) => {
    const d = drill.toLowerCase();
    if (d.includes('push')) return '💪';
    if (d.includes('squat')) return '🦵';
    if (d.includes('plank')) return '🧘';
    if (d.includes('knee')) return '🏃';
    if (d.includes('reaction')) return '⚡';
    if (d.includes('balance')) return '⚖️';
    if (d.includes('curl')) return '🏋️';
    if (d.includes('jack')) return '✨';
    return '🎯';
  };

  if (currentUser?.role === 'coach') {
    // Coach View Improvements (Condensed)
    return (
      <div className="max-w-7xl mx-auto space-y-10 pb-12">
        <header className="flex items-end justify-between">
          <div>
            <h2 className="text-4xl font-black text-slate-950 tracking-tight-extreme">Scouting Dashboard</h2>
            <p className="text-slate-500 font-medium mt-1">Global oversight and talent identification metrics.</p>
          </div>
          <div className="flex gap-3">
            <button className="glass text-slate-900 px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-white transition-all btn-athletic">
              <span className="material-icons-round text-lg">tune</span> Filters
            </button>
            <button className="bg-slate-950 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-xl hover:scale-[1.02] transition-transform btn-athletic">
              <span className="material-icons-round text-lg">file_download</span> Export
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Athletes', val: athletes.length, sub: 'Active Registry', color: 'primary' },
            { label: 'Sessions', val: assessments.length, sub: 'Total Evaluated', color: 'slate' },
            { label: 'Active Today', val: assessments.filter(a => new Date(a.createdAt).toDateString() === new Date().toDateString()).length, sub: 'Real-time Pulse', color: 'slate' },
            { label: 'System Avg', val: '94%', sub: 'Performance Accuracy', color: 'slate' }
          ].map((stat, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border border-slate-100 shadow-sm ${stat.color === 'primary' ? 'bg-primary text-white shadow-glow' : 'bg-white text-slate-900'}`}>
              <p className={`text-[10px] font-black uppercase tracking-widest mb-6 ${stat.color === 'primary' ? 'text-white/80' : 'text-slate-400'}`}>{stat.label}</p>
              <p className="text-4xl font-black tracking-tighter mb-4">{stat.val}</p>
              <div className={`text-[9px] font-black uppercase px-3 py-1 rounded-full w-fit ${stat.color === 'primary' ? 'bg-white/10' : 'bg-slate-50 text-slate-500'}`}>{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-8 bg-white rounded-4xl border border-slate-100 shadow-premium overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Talent Roster</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{athletes.length} Registered</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50 bg-slate-50/30">
                    <th className="px-10 py-5">Athlete Profile</th>
                    <th className="px-10 py-5">Disciplines</th>
                    <th className="px-10 py-5">Metrics</th>
                    <th className="px-10 py-5 text-right">Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {athletes.map(a => {
                    const athleteAssessments = assessments.filter(as => as.athleteId === a.uid);
                    return (
                      <tr key={a.uid} className="hover:bg-slate-50/80 transition-all cursor-pointer group">
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-primary flex items-center justify-center font-black group-hover:scale-110 transition-transform">
                              {a.full_name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-black text-slate-900 text-sm leading-none mb-1">{a.full_name}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{a.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                           <p className="text-xs font-bold text-slate-700">{a.sport}</p>
                           <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter mt-1">{a.age || '--'}Y • {a.height || '--'}CM</p>
                        </td>
                        <td className="px-10 py-6">
                           <div className="flex items-baseline gap-1">
                             <span className="text-lg font-black text-slate-900">{athleteAssessments.length}</span>
                             <span className="text-[10px] font-black text-slate-400 uppercase">Drills</span>
                           </div>
                        </td>
                        <td className="px-10 py-6 text-right">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${athleteAssessments.length > 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                            {athleteAssessments.length > 5 ? 'High Output' : 'Evaluating'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 bg-white p-10 rounded-4xl border border-slate-100 shadow-premium flex flex-col">
             <div className="mb-10">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Global Feed</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Live Performance Logs</p>
             </div>
            <div className="space-y-8 flex-1 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
              {assessments.slice(0, 15).map(a => {
                const athlete = athletes.find(ath => ath.uid === a.athleteId);
                return (
                  <div key={a.id} className="flex gap-5 group">
                    <div className="w-1.5 self-stretch bg-slate-50 rounded-full overflow-hidden shrink-0">
                      <div className="h-1/3 bg-primary group-hover:h-full transition-all duration-500"></div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1.5">
                        <p className="text-[11px] font-black text-slate-900">{athlete?.full_name}</p>
                        <p className="text-[9px] font-black text-slate-300 tracking-widest">{new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <p className="text-[12px] text-slate-500 font-medium leading-snug">
                        Completed <span className="font-bold text-slate-900">{a.drill}</span> session with <span className="text-primary font-black">{a.score}{a.unit}</span>.
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const chartData = assessments.slice(0, 7).reverse().map(a => ({
    date: new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: a.score
  }));
  const totalReps = assessments.filter(a => a.unit === 'Reps').reduce((acc, curr) => acc + curr.score, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-12">
      <header className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-black text-slate-950 tracking-tight-extreme uppercase italic">Dashboard</h2>
          <p className="text-slate-500 font-medium mt-1">Aggregated biological and performance feedback.</p>
        </div>
        <button onClick={() => navigate('/assessment')} className="bg-primary text-white px-8 py-4 rounded-3xl font-black text-sm flex items-center gap-3 shadow-glow hover:scale-105 transition-all btn-athletic">
          <span className="material-icons-round text-xl">add_circle</span>
          Launch Drill
        </button>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Intensity Streak', val: `${dbService.getStreak()} Days`, sub: 'Peak consistency', color: 'primary' },
          { label: 'Volume Metric', val: totalReps.toLocaleString(), sub: 'Cumulative Reps', color: 'slate' },
          { label: 'Evaluation Goal', val: `${dbService.getDailyProgress()}/2`, sub: 'Sessions Today', color: 'slate' },
          { label: 'Athletic Tier', val: 'Elite', sub: 'Performance Rank', color: 'slate' }
        ].map((stat, i) => (
          <div key={i} className={`p-8 rounded-[2rem] border border-slate-100 shadow-sm ${stat.color === 'primary' ? 'bg-primary text-white shadow-glow' : 'bg-white text-slate-900'}`}>
            <p className={`text-[10px] font-black uppercase tracking-widest mb-6 ${stat.color === 'primary' ? 'text-white/80' : 'text-slate-400'}`}>{stat.label}</p>
            <p className="text-4xl font-black tracking-tighter mb-4">{stat.val}</p>
            <div className={`text-[9px] font-black uppercase px-3 py-1 rounded-full w-fit ${stat.color === 'primary' ? 'bg-white/10' : 'bg-slate-50 text-slate-500'}`}>{stat.sub}</div>
          </div>
        ))}
      </div>

      <section className="space-y-8">
        <div className="flex justify-between items-center border-l-4 border-primary pl-6">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Hall of Fame
            </h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Lifetime Records & Best Outputs</p>
          </div>
        </div>
        
        {records.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {records.map(record => (
              <div key={record.id} className="bg-slate-950 p-8 rounded-4xl text-white shadow-2xl border border-slate-800 flex flex-col relative overflow-hidden group hover:border-primary transition-all duration-300">
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 group-hover:text-primary transition-all">
                    {getDrillIcon(record.drill)}
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mb-1">Achieved</p>
                    <p className="text-[11px] font-bold text-slate-500">{new Date(record.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 relative z-10">{record.drill}</h4>
                <p className="text-5xl font-black text-white tabular-nums tracking-tighter relative z-10">
                  {record.score}
                  <span className="text-xs font-black text-primary ml-1.5 uppercase">{record.unit}</span>
                </p>
                <span className="material-icons-round absolute -right-6 -bottom-6 text-8xl opacity-[0.05] text-white rotate-12 group-hover:opacity-10 group-hover:rotate-0 transition-all">emoji_events</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-4xl p-16 text-center">
            <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-400">
              <span className="material-icons-round text-4xl opacity-50">military_tech</span>
            </div>
            <p className="font-black text-slate-900 text-lg">Empty Record Vault</p>
            <p className="text-slate-400 text-sm mt-1">Submit your first assessment to establish a technical benchmark.</p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 bg-white p-10 rounded-4xl border border-slate-100 shadow-premium">
          <div className="flex justify-between items-center mb-12">
             <h3 className="text-xl font-black text-slate-900 tracking-tight">Performance Trend</h3>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">7-Day Analysis</p>
          </div>
          <div className="h-80">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#cbd5e1" fontSize={10} fontWeight={700} tickLine={false} axisLine={false} dy={15} />
                  <YAxis stroke="#cbd5e1" fontSize={10} fontWeight={700} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)', padding: '16px' }}
                    labelStyle={{ fontWeight: 900, marginBottom: '4px', textTransform: 'uppercase', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#10b981" fillOpacity={1} fill="url(#colorScore)" strokeWidth={4} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                 <span className="material-icons-round text-4xl opacity-20">insights</span>
                 <p className="text-sm font-medium">Insufficient data for trend projection.</p>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 bg-white rounded-4xl border border-slate-100 shadow-premium overflow-hidden flex flex-col">
          <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/20">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Journal Log</h3>
          </div>
          <div className="overflow-y-auto max-h-[400px] custom-scrollbar">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                  <th className="px-10 py-5">Drill</th>
                  <th className="px-10 py-5">Output</th>
                  <th className="px-10 py-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {assessments.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-10 py-6">
                      <p className="font-black text-slate-900 text-sm">{a.drill}</p>
                    </td>
                    <td className="px-10 py-6">
                      <p className="text-lg font-black text-slate-900 leading-none">{a.score} <span className="text-[10px] text-primary uppercase">{a.unit}</span></p>
                    </td>
                    <td className="px-10 py-6 text-right text-slate-400 text-[11px] font-bold uppercase">{new Date(a.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
