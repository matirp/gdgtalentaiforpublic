
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { getCoachingFeedback, speakText } from '../services/geminiService';
import { DrillType } from '../types';

interface Props {
  drill: DrillType;
  onComplete: (score: number) => void;
}

const PoseAssessment: React.FC<Props> = ({ drill, onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(0);
  const [feedback, setFeedback] = useState('Positioning...');
  const [isInitializing, setIsInitializing] = useState(true);
  const [exerciseStarted, setExerciseStarted] = useState(false);
  const [debugAngle, setDebugAngle] = useState<number | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  // Use refs for values needed in the high-frequency animation loop
  const stateRef = useRef({
    count: 0,
    stage: 'none' as string | null,
    minAngleThisRep: 180,
    minAngleL: 180,
    minAngleR: 180,
    isFeedbackLoading: false,
    cueHistory: [] as string[],
    isProcessing: false,
    exerciseStarted: false,
    drill: drill,
    hasInitialized: false,
    warning: null as string | null,
  });

  // Sync refs with state when they change
  useEffect(() => {
    stateRef.current.drill = drill;
    stateRef.current.exerciseStarted = exerciseStarted;
  }, [drill, exerciseStarted]);

  useEffect(() => {
    stateRef.current.warning = warning;
  }, [warning]);

  const setFeedbackState = (text: string) => {
    setFeedback(prev => {
      if (prev !== text) {
        speakText(text);
        return text;
      }
      return prev;
    });
  };

  useEffect(() => {
    const msg = "Join your hands (clap) to begin.";
    setFeedback(msg);
    speakText(msg);
    setCount(0);
    setExerciseStarted(false);
    setWarning(null);
    setDebugAngle(null);
    
    stateRef.current.count = 0;
    stateRef.current.stage = null;
    stateRef.current.minAngleThisRep = 180;
    stateRef.current.minAngleL = 180;
    stateRef.current.minAngleR = 180;
    stateRef.current.exerciseStarted = false;
  }, [drill]);

  const requestGeminiFeedback = useCallback(async (metrics: any) => {
    if (stateRef.current.isFeedbackLoading) return;
    stateRef.current.isFeedbackLoading = true;
    
    try {
      const coachingText = await getCoachingFeedback({
        drill: stateRef.current.drill,
        count: stateRef.current.count,
        history: stateRef.current.cueHistory,
        coachStyle: 'encouraging',
        metrics
      });
      
      setFeedbackState(coachingText);
      stateRef.current.cueHistory.push(coachingText);
      if (stateRef.current.cueHistory.length > 3) stateRef.current.cueHistory.shift();
    } catch (e) {
      console.error("Coaching feedback error:", e);
    } finally {
      stateRef.current.isFeedbackLoading = false;
    }
  }, []);

  const onPoseResults = useCallback((results: any) => {
    if (!canvasRef.current || !results.image) return;
    const canvasCtx = canvasRef.current.getContext('2d');
    if (!canvasCtx) return;

    if (!stateRef.current.hasInitialized) {
      stateRef.current.hasInitialized = true;
      setIsInitializing(false);
    }

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

    if (results.poseLandmarks) {
      const lm = results.poseLandmarks;
      
      const calculateAngle = (a: any, b: any, c: any) => {
        const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
        let angle = Math.abs((radians * 180.0) / Math.PI);
        if (angle > 180.0) angle = 360 - angle;
        return angle;
      };

      const currentDrill = stateRef.current.drill;
      const started = stateRef.current.exerciseStarted;

      // --- UNIVERSAL START TRIGGER: CLAP ---
      if (!started) {
        const l_wrist = lm[15], r_wrist = lm[16];
        if (l_wrist && r_wrist && l_wrist.visibility > 0.5 && r_wrist.visibility > 0.5) {
          const dist = Math.hypot(r_wrist.x - l_wrist.x, r_wrist.y - l_wrist.y);
          if (dist < 0.12) {
            setExerciseStarted(true);
            stateRef.current.exerciseStarted = true;
            setFeedbackState("Ready! Let's begin the evaluation.");
          }
        }
      }

      // --- DRILL LOGIC ---
      if (stateRef.current.exerciseStarted) {
        if (currentDrill === DrillType.PushUps) {
          const leftS = lm[11], leftE = lm[13], leftW = lm[15], leftH = lm[23], leftK = lm[25], leftA = lm[27];
          const rightS = lm[12], rightE = lm[14], rightW = lm[16], rightH = lm[24], rightK = lm[26], rightA = lm[28];
          
          const leftVis = (leftS?.visibility || 0) + (leftE?.visibility || 0) + (leftW?.visibility || 0);
          const rightVis = (rightS?.visibility || 0) + (rightE?.visibility || 0) + (rightW?.visibility || 0);
          
          const useLeft = leftVis >= rightVis;
          const shoulder = useLeft ? leftS : rightS;
          const elbow = useLeft ? leftE : rightE;
          const wrist = useLeft ? leftW : rightW;
          const hip = useLeft ? leftH : rightH;
          const knee = useLeft ? leftK : rightK;
          const ankle = useLeft ? leftA : rightA;

          if ([shoulder, elbow, wrist, hip, knee, ankle].every(l => l && l.visibility > 0.45)) {
            const elbowAngle = calculateAngle(shoulder, elbow, wrist);
            const hipAngle = calculateAngle(shoulder, hip, ankle);
            
            const dx = Math.abs(ankle.x - shoulder.x);
            const dy = Math.abs(ankle.y - shoulder.y);
            const bodyTilt = Math.atan2(dy, dx) * (180 / Math.PI);
            
            const isHorizontal = bodyTilt < 35;
            const plankOk = hipAngle > 155 && hipAngle < 205;
            
            setDebugAngle(Math.round(elbowAngle));

            if (!isHorizontal) {
              if (stateRef.current.warning !== "GET HORIZONTAL") setWarning("GET HORIZONTAL");
            } else if (!plankOk) {
              if (stateRef.current.warning !== "FIX BACK ALIGNMENT") setWarning("FIX BACK ALIGNMENT");
            } else {
              if (stateRef.current.warning !== null) setWarning(null);
            }

            if (isHorizontal) {
              if (elbowAngle < 95) stateRef.current.stage = "down";
              if (stateRef.current.stage === "down" && elbowAngle < stateRef.current.minAngleThisRep) {
                stateRef.current.minAngleThisRep = elbowAngle;
              }

              if (elbowAngle > 160 && stateRef.current.stage === "down") {
                stateRef.current.stage = "up";
                if (plankOk && stateRef.current.minAngleThisRep < 105) {
                  stateRef.current.count += 1;
                  setCount(stateRef.current.count);
                  requestGeminiFeedback({ minElbowAngle: stateRef.current.minAngleThisRep, hipAngle });
                }
                stateRef.current.minAngleThisRep = 180;
              }
            }
          } else {
            if (stateRef.current.warning !== "ENSURE PROFILE VIEW") setWarning("ENSURE PROFILE VIEW");
          }
        } else if (currentDrill === DrillType.Squats) {
          const leftHip = lm[23], leftKnee = lm[25], leftAnkle = lm[27];
          const rightHip = lm[24], rightKnee = lm[26], rightAnkle = lm[28];
          const leftVis = (leftHip?.visibility || 0) + (leftKnee?.visibility || 0) + (leftAnkle?.visibility || 0);
          const rightVis = (rightHip?.visibility || 0) + (rightKnee?.visibility || 0) + (rightAnkle?.visibility || 0);
          
          const hip = leftVis >= rightVis ? leftHip : rightHip;
          const knee = leftVis >= rightVis ? leftKnee : rightKnee;
          const ankle = leftVis >= rightVis ? leftAnkle : rightAnkle;

          if (hip?.visibility > 0.5 && knee?.visibility > 0.5 && ankle?.visibility > 0.5) {
            const kneeAngle = calculateAngle(hip, knee, ankle);
            setDebugAngle(Math.round(kneeAngle));
            if (stateRef.current.warning !== null) setWarning(null);

            if (kneeAngle < 105) stateRef.current.stage = "down";
            if (stateRef.current.stage === "down" && kneeAngle < stateRef.current.minAngleThisRep) {
              stateRef.current.minAngleThisRep = kneeAngle;
            }

            if (kneeAngle > 155 && stateRef.current.stage === "down") {
              stateRef.current.stage = "up";
              if (stateRef.current.minAngleThisRep < 115) {
                stateRef.current.count += 1;
                setCount(stateRef.current.count);
                requestGeminiFeedback({ minKneeAngle: stateRef.current.minAngleThisRep });
              }
              stateRef.current.minAngleThisRep = 180;
            }
          } else {
            if (stateRef.current.warning !== "STAND FURTHER BACK") setWarning("STAND FURTHER BACK");
          }
        } else if (currentDrill === DrillType.BicepCurls) {
          const l_shoulder = lm[11], r_shoulder = lm[12];
          const l_elbow = lm[13], r_elbow = lm[14];
          const l_wrist = lm[15], r_wrist = lm[16];
          const r_hip = lm[24], r_knee = lm[26];

          if ([l_shoulder, r_shoulder, l_elbow, r_elbow, l_wrist, r_wrist, r_hip, r_knee].every(l => l && l.visibility > 0.5)) {
            const l_angle = calculateAngle(l_shoulder, l_elbow, l_wrist);
            const r_angle = calculateAngle(r_shoulder, r_elbow, r_wrist);
            const body_angle = calculateAngle(r_shoulder, r_hip, r_knee);
            setDebugAngle(Math.round((l_angle + r_angle) / 2));
            if (stateRef.current.warning !== null && body_angle >= 165) setWarning(null);

            if (l_angle < 45 && r_angle < 45) {
              stateRef.current.stage = "up";
              stateRef.current.minAngleL = Math.min(stateRef.current.minAngleL, l_angle);
              stateRef.current.minAngleR = Math.min(stateRef.current.minAngleR, r_angle);
            }

            if (l_angle > 160 && r_angle > 160 && stateRef.current.stage === "up") {
              stateRef.current.stage = "down";
              stateRef.current.count++;
              setCount(stateRef.current.count);
              requestGeminiFeedback({ minL: stateRef.current.minAngleL, minR: stateRef.current.minAngleR, bodyAngle: body_angle });
              stateRef.current.minAngleL = 180;
              stateRef.current.minAngleR = 180;
            }
            
            if (body_angle < 165) {
              if (stateRef.current.warning !== "STAND UPRIGHT") setWarning("STAND UPRIGHT");
            }
          } else {
            if (stateRef.current.warning !== "ENSURE FULL BODY VISIBLE") setWarning("ENSURE FULL BODY VISIBLE");
          }
        } else {
          if (stateRef.current.warning !== null) setWarning(null);
        }
      }

      const draw = (window as any).drawConnectors;
      const connections = (window as any).POSE_CONNECTIONS;
      if (draw && connections) {
        draw(canvasCtx, lm, connections, { color: stateRef.current.warning ? '#ef4444' : '#10b981', lineWidth: 3 });
      }
    }
    canvasCtx.restore();
  }, [requestGeminiFeedback]);

  const resultsHandlerRef = useRef(onPoseResults);
  useEffect(() => {
    resultsHandlerRef.current = onPoseResults;
  }, [onPoseResults]);

  useEffect(() => {
    let isLive = true;
    let pose: any = null;
    let stream: MediaStream | null = null;
    let frameId: number;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720, frameRate: { ideal: 30 } }
        });
        if (videoRef.current && isLive) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            requestAnimationFrame(processFrame);
          };
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setFeedbackState("Camera error. Please allow access.");
      }
    };

    const processFrame = async () => {
      if (!isLive || !videoRef.current || !pose) return;
      
      if (videoRef.current.readyState === 4 && !stateRef.current.isProcessing) {
        stateRef.current.isProcessing = true;
        try {
          await pose.send({ image: videoRef.current });
        } catch (err) {
          console.error("Pose processing frame error:", err);
        } finally {
          stateRef.current.isProcessing = false;
        }
      }
      
      if (isLive) frameId = requestAnimationFrame(processFrame);
    };

    const setupAI = async () => {
      const PoseCtor = (window as any).Pose;
      if (!PoseCtor) return;

      pose = new PoseCtor({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
      });
      
      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      pose.onResults((results: any) => {
        if (isLive) resultsHandlerRef.current(results);
      });

      await startCamera();
    };

    setupAI();

    return () => {
      isLive = false;
      cancelAnimationFrame(frameId);
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (pose) try { pose.close(); } catch (e) {}
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center text-primary shadow-glow">
               <span className="material-icons-round text-2xl">bolt</span>
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-900 leading-none">{drill}</h3>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Live Bio-Tracking</p>
             </div>
          </div>
          <button onClick={() => onComplete(count)} className="bg-slate-950 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary transition shadow-xl btn-athletic">End Session</button>
        </div>

        <div className="relative aspect-video bg-slate-950 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-slate-50">
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas ref={canvasRef} className="w-full h-full object-cover" width={1280} height={720} />
          
          {isInitializing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 z-50">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-white font-black tracking-widest uppercase text-[10px]">Syncing Engine...</p>
            </div>
          )}

          {warning && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-40 animate-pulse">
              <div className="bg-red-600/90 text-white px-6 py-2.5 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-2xl flex items-center border border-white/20 backdrop-blur-md">
                <span className="material-icons-round text-sm mr-2">warning</span>
                {warning}
              </div>
            </div>
          )}

          <div className="absolute top-8 right-8 z-40 flex flex-col gap-4">
            <div className="bg-white/95 backdrop-blur-xl px-10 py-6 rounded-[2.5rem] shadow-2xl flex flex-col items-center min-w-[160px]">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">REPS</span>
              <span className="text-7xl font-black text-slate-900 tabular-nums leading-none tracking-tighter">{count}</span>
            </div>
            {debugAngle !== null && (
              <div className="bg-slate-950/80 backdrop-blur-xl px-5 py-3 rounded-2xl text-white text-center border border-white/10">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">ANGLE</p>
                <p className="text-2xl font-black">{debugAngle}°</p>
              </div>
            )}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full px-10 z-40 max-w-xl">
            <div className={`bg-white/95 backdrop-blur-2xl p-4 rounded-[2rem] shadow-2xl border-2 transition-all duration-300 flex items-center gap-4 ${stateRef.current.isFeedbackLoading ? 'border-primary' : 'border-white'}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0 transition-all ${stateRef.current.isFeedbackLoading ? 'bg-primary animate-pulse' : 'bg-slate-950'}`}>
                <span className="material-icons-round text-2xl">{stateRef.current.isFeedbackLoading ? 'auto_awesome' : 'psychology'}</span>
              </div>
              <div className="flex-1">
                <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mb-0.5">COACH INSTRUCTION</p>
                <p className="text-slate-900 font-black text-base leading-tight tracking-tight">
                  {stateRef.current.isFeedbackLoading ? 'Analyzing...' : feedback}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoseAssessment;
