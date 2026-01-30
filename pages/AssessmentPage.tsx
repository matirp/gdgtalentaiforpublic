
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PoseAssessment from '../components/PoseAssessment';
import ReactionTest from '../components/ReactionTest';
import { DrillType } from '../types';
import { dbService } from '../services/dbService';

const AssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState<'selection' | 'active' | 'results'>('selection');
  const [selectedDrill, setSelectedDrill] = useState<DrillType | null>(null);
  const [finalScore, setFinalScore] = useState<number>(0);
  const [isNewPB, setIsNewPB] = useState<boolean>(false);

  useEffect(() => {
    const state = location.state as { autoDrill?: DrillType };
    if (state?.autoDrill) {
      setSelectedDrill(state.autoDrill);
      setStep('active');
    }
  }, [location]);

  const drills = [
    // Priority Drills (Top)
    { type: DrillType.PushUps, desc: 'Biomechanical arm/chest extension analysis.', icon: '💪', category: 'Strength' },
    { type: DrillType.Squats, desc: 'Compound lower body power & depth tracking.', icon: '🦵', category: 'Power' },
    { type: DrillType.ReactionTime, desc: 'Visual reflex latency testing.', icon: '⚡', category: 'Neural' },
    // Other Drills
    { type: DrillType.BicepCurls, desc: 'Isolated elbow flexion strength.', icon: '🏋️', category: 'Strength' },
    { type: DrillType.ReverseLunges, desc: 'Unilateral stability & eccentric control.', icon: '🚶', category: 'Strength' },
    { type: DrillType.PlankHold, desc: 'Static core endurance & postural alignment.', icon: '🧘', category: 'Core' },
    { type: DrillType.HighKnees, desc: 'Dynamic hip flexion & cardio intensity.', icon: '🏃', category: 'Agility' },
    { type: DrillType.JumpingJacks, desc: 'Full body synchronization & tempo.', icon: '✨', category: 'Cardio' },
    { type: DrillType.Balance, desc: 'Proprioceptive stability evaluation.', icon: '⚖️', category: 'Stability' },
  ];

  const handleDrillSelect = (type: DrillType) => {
    setSelectedDrill(type);
    setStep('active');
  };

  const onAssessmentComplete = (score: number) => {
    setFinalScore(score);
    if (selectedDrill) {
      const previousPB = dbService.getPersonalBest(selectedDrill);
      if (previousPB === null) setIsNewPB(score > 0);
      else setIsNewPB(selectedDrill === DrillType.ReactionTime ? score < previousPB : score > previousPB);
    }
    setStep('results');
  };

  const saveResults = () => {
    if (!selectedDrill) return;
    dbService.addAssessment({
      drill: selectedDrill,
      score: finalScore,
      unit: selectedDrill === DrillType.ReactionTime ? 'ms' : (selectedDrill === DrillType.PlankHold || selectedDrill === DrillType.Balance ? 'sec' : 'Reps')
    });
    navigate('/');
  };

  if (step === 'selection') {
    return (
      <div className="max-w-6xl mx-auto space-y-12 pb-12">
        <header>
          <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 bg-primary/10 rounded-full">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Select a Drill</span>
          </div>
          <h1 className="text-5xl font-black text-slate-950 tracking-tight-extreme">Drill Selection</h1>
          <p className="text-slate-500 mt-2 font-medium max-w-2xl">Pick a drill to test your performance. The AI coach will help track your reps and form.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {drills.map((d) => (
            <div 
              key={d.type}
              onClick={() => handleDrillSelect(d.type)}
              className="bg-white p-10 rounded-4xl border border-slate-100 hover:shadow-premium hover:border-primary transition-all cursor-pointer group relative overflow-hidden flex flex-col min-h-[380px] btn-athletic"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:bg-slate-950 group-hover:text-primary transition-all shadow-sm">
                {d.icon}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{d.category}</span>
                  {dbService.getPersonalBest(d.type) !== null && (
                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                      <span className="material-icons-round text-xs">emoji_events</span>
                      Best: {dbService.getPersonalBest(d.type)}
                    </div>
                  )}
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 group-hover:translate-x-1 transition-transform">{d.type}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{d.desc}</p>
              </div>

              <div className="mt-8 flex items-center gap-3">
                 <div className="flex-1 h-12 bg-slate-950 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center group-hover:bg-primary transition-colors">
                    Start Drill
                 </div>
              </div>
              
              <span className="material-icons-round absolute -right-6 -bottom-6 text-9xl opacity-[0.02] rotate-12 group-hover:opacity-10 transition-all">radar</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'active') {
    return (
      <div className="max-w-7xl mx-auto pb-12">
        <div className="flex items-center justify-between mb-10">
          <button 
            onClick={() => { setStep('selection'); setSelectedDrill(null); }}
            className="glass px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500 hover:bg-white transition-all flex items-center shadow-sm btn-athletic"
          >
            <span className="material-icons-round text-lg mr-2">cancel</span>
            Cancel Session
          </button>
          <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex flex-col text-right">
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Tracking Active</span>
                <span className="text-xs font-black text-slate-900 uppercase italic">Camera Monitoring</span>
             </div>
             <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
          </div>
        </div>
        {selectedDrill === DrillType.ReactionTime ? (
          <ReactionTest onComplete={onAssessmentComplete} />
        ) : (
          <PoseAssessment drill={selectedDrill as any} onComplete={onAssessmentComplete} />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="bg-white p-14 rounded-[4rem] shadow-premium border border-slate-100 relative overflow-hidden text-center">
        {isNewPB && (
          <div className="absolute top-0 right-0 bg-primary text-white px-14 py-4 rotate-45 translate-x-12 translate-y-10 font-black text-[10px] uppercase tracking-[0.3em] shadow-xl z-20">
            NEW RECORD
          </div>
        )}
        
        <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-12 transition-all transform hover:rotate-12 ${isNewPB ? 'bg-primary text-white shadow-glow animate-bounce' : 'bg-slate-950 text-white'}`}>
          <span className="material-icons-round text-5xl">{isNewPB ? 'auto_awesome' : 'task_alt'}</span>
        </div>

        <h2 className="text-5xl font-black text-slate-950 tracking-tight-extreme italic mb-3">
          {isNewPB ? 'NEW RECORD!' : 'DONE!'}
        </h2>
        <p className="text-slate-500 font-bold uppercase text-[11px] tracking-widest mb-12">Results for: <strong>{selectedDrill}</strong></p>
        
        <div className={`rounded-4xl p-14 mb-12 border transition-all ${isNewPB ? 'bg-slate-950 border-slate-800 text-white shadow-2xl' : 'bg-slate-50 border-slate-100'}`}>
          <p className={`text-[10px] font-black uppercase tracking-[0.4em] mb-6 ${isNewPB ? 'text-primary' : 'text-slate-400'}`}>
            Your Performance
          </p>
          <div className="text-[11rem] font-black tabular-nums tracking-tighter leading-none mb-6">
            {finalScore} 
          </div>
          <p className={`text-xs font-black uppercase tracking-[0.3em] ${isNewPB ? 'text-slate-400' : 'text-slate-300'}`}>
            Validated {selectedDrill === DrillType.ReactionTime ? 'milliseconds' : (selectedDrill === DrillType.PlankHold || selectedDrill === DrillType.Balance ? 'seconds' : 'Repetitions')}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <button 
            onClick={saveResults}
            className="w-full bg-primary text-white py-6 rounded-3xl font-black uppercase tracking-widest text-sm hover:scale-[1.02] transition-all shadow-glow btn-athletic"
          >
            Save Results
          </button>
          <button 
            onClick={() => { setStep('selection'); setIsNewPB(false); setSelectedDrill(null); }}
            className="w-full py-6 rounded-3xl font-black uppercase tracking-widest text-xs text-slate-400 hover:text-slate-900 transition-colors btn-athletic"
          >
            Exit without saving
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentPage;
