
import { GoogleGenAI } from "@google/genai";

export interface CoachingContext {
  drill: string;
  count: number;
  history: string[]; 
  metrics: {
    minElbowAngle?: number;
    minKneeAngle?: number;
    hipAngle?: number;
    backAngle?: number;
  };
  coachStyle: 'encouraging' | 'intense';
}

export const getCoachingFeedback = async (context: CoachingContext) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const { drill, count, metrics, coachStyle } = context;
    
    const systemInstruction = coachStyle === 'intense' 
      ? "You are a direct, elite performance coach. Give a 5-word technical correction. No fluff. Focus on the provided biometric angles."
      : "You are an encouraging trainer. Provide a brief, supportive technical cue (under 8 words).";

    let drillContext = "";
    if (drill.toLowerCase().includes('squat')) {
      drillContext = `Squat Context: Knee angle was ${metrics.minKneeAngle}deg. Below 100 is elite. Suggest balance or depth improvements.`;
    } else if (drill.toLowerCase().includes('push')) {
      drillContext = `Pushup Context: Elbow angle was ${metrics.minElbowAngle}deg. Hip alignment at ${metrics.hipAngle}deg.`;
    }

    const prompt = `
      Exercise: ${drill}
      Reps: ${count}
      ${drillContext}
      Biometrics: ${JSON.stringify(metrics)}
      Task: Provide one immediate correction based on these angles.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.5,
      }
    });

    return response.text?.trim() || "Keep going, stay focused.";
  } catch (error) {
    console.error("Coaching API Error:", error);
    return "Focus on your form.";
  }
};

export const speakText = (text: string, style: 'encouraging' | 'intense' = 'encouraging') => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = style === 'intense' ? 1.1 : 0.95;
  utterance.pitch = 1.0;
  
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (voice) utterance.voice = voice;

  window.speechSynthesis.speak(utterance);
};
