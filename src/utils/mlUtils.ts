import { DailyLog, Scores, ShapData, UserProfile } from '../store/useStore';

export const predictScoresFallback = (log: DailyLog): Scores => {
  // Base scores
  let stress = 40;
  let bfi = 30;
  let attention = 60;
  let mes = 70;

  // Sleep impact (target 8h)
  const sleepDiff = 8 - log.sleep_hours;
  stress += sleepDiff * 5;
  bfi += sleepDiff * 6;
  attention -= sleepDiff * 4;
  mes -= sleepDiff * 2;

  // Water impact (target 8 glasses)
  const waterDiff = 8 - log.water_glasses;
  if (waterDiff > 0) {
    stress += waterDiff * 2;
    bfi += waterDiff * 3;
    attention -= waterDiff * 2;
    mes -= waterDiff * 4;
  }

  // Work hours (target 8h)
  const workDiff = log.work_hours - 8;
  if (workDiff > 0) {
    stress += workDiff * 4;
    bfi += workDiff * 2;
    attention -= workDiff * 1;
  }

  // Screen time (target 4h)
  const screenDiff = log.screen_time - 4;
  if (screenDiff > 0) {
    stress += screenDiff * 1.5;
    bfi += screenDiff * 2.5;
    attention -= screenDiff * 2;
  }

  // Sugar impact
  stress += log.sugar_score * 1.5;
  bfi += log.sugar_score * 2;
  attention -= log.sugar_score * 1.5;
  mes -= log.sugar_score * 3;

  // Protein impact
  mes += log.protein_score * 2;
  attention += log.protein_score * 1;

  // Caffeine
  if (log.caffeine > 3) {
    stress += (log.caffeine - 3) * 3;
    bfi += (log.caffeine - 3) * 2;
  }

  // Exam week
  if (log.exam_week) {
    stress += 15;
    attention += 5; // Adrenaline
  }

  // Clip scores
  return {
    stress: Math.max(0, Math.min(100, Math.round(stress))),
    bfi: Math.max(0, Math.min(100, Math.round(bfi))),
    attention: Math.max(0, Math.min(100, Math.round(attention))),
    mes: Math.max(0, Math.min(100, Math.round(mes))),
  };
};

export const getShapFallback = (log: DailyLog): ShapData[] => {
  const shap: ShapData[] = [];

  const sleepDiff = 8 - log.sleep_hours;
  if (Math.abs(sleepDiff) > 0.5) {
    shap.push({
      feature: 'sleep_hours',
      shap_value: Math.abs(sleepDiff * 5),
      direction: sleepDiff > 0 ? 'increases' : 'decreases',
      user_value: `${log.sleep_hours}h`,
      readable_name: 'Sleep duration',
    });
  }

  const workDiff = log.work_hours - 8;
  if (Math.abs(workDiff) > 0.5) {
    shap.push({
      feature: 'work_hours',
      shap_value: Math.abs(workDiff * 4),
      direction: workDiff > 0 ? 'increases' : 'decreases',
      user_value: `${log.work_hours}h`,
      readable_name: 'Work hours',
    });
  }

  const waterDiff = 8 - log.water_glasses;
  if (Math.abs(waterDiff) > 1) {
    shap.push({
      feature: 'water_glasses',
      shap_value: Math.abs(waterDiff * 2),
      direction: waterDiff > 0 ? 'increases' : 'decreases',
      user_value: `${log.water_glasses} glasses`,
      readable_name: 'Hydration',
    });
  }

  if (log.sugar_score > 3) {
    shap.push({
      feature: 'sugar_score',
      shap_value: log.sugar_score * 1.5,
      direction: 'increases',
      user_value: `${log.sugar_score}/10`,
      readable_name: 'Sugar intake',
    });
  }

  const screenDiff = log.screen_time - 4;
  if (Math.abs(screenDiff) > 1) {
    shap.push({
      feature: 'screen_time',
      shap_value: Math.abs(screenDiff * 1.5),
      direction: screenDiff > 0 ? 'increases' : 'decreases',
      user_value: `${log.screen_time}h`,
      readable_name: 'Screen time',
    });
  }

  if (log.exam_week) {
    shap.push({
      feature: 'exam_week',
      shap_value: 15,
      direction: 'increases',
      user_value: 'Yes',
      readable_name: 'Exam/deadline pressure',
    });
  }

  // Sort by absolute shap value descending
  return shap.sort((a, b) => b.shap_value - a.shap_value).slice(0, 8);
};

export const getScoreStatus = (score: number, metric: 'stress' | 'bfi' | 'attention' | 'mes'): 'good' | 'warning' | 'danger' => {
  if (metric === 'stress') return score < 40 ? 'good' : score <= 70 ? 'warning' : 'danger';
  if (metric === 'bfi') return score < 30 ? 'good' : score <= 60 ? 'warning' : 'danger';
  if (metric === 'attention') return score > 70 ? 'good' : score >= 40 ? 'warning' : 'danger';
  if (metric === 'mes') return score > 70 ? 'good' : score >= 40 ? 'warning' : 'danger';
  return 'good';
};

export const getScoreColor = (status: 'good' | 'warning' | 'danger'): string => {
  if (status === 'good') return 'var(--color-score-good)';
  if (status === 'warning') return 'var(--color-score-warn)';
  return 'var(--color-score-danger)';
};

export const computeBfiFromStroop = (rtMs: number, errors: number): number => {
  const bfi = (rtMs - 200) / 6 + errors * 4;
  return Math.max(0, Math.min(100, Math.round(bfi)));
};

const ML_API = import.meta.env.VITE_ML_API_URL || 'http://localhost:8000';

// Check if backend is reachable — called once on module load
export let API_AVAILABLE = false;
(async () => {
  try {
    const r = await fetch(`${ML_API}/health`, { signal: AbortSignal.timeout(2000) });
    if (r.ok) { API_AVAILABLE = true; console.log('✅ NeuroFlow backend connected'); }
  } catch { console.log('ℹ️ Backend offline — using formula fallback'); }
})();

export const predictScoresFromAPI = async (
  log: DailyLog,
  profile: UserProfile
): Promise<{
  scores: Scores;
  shapData: ShapData[];
  stressClass: string;
  confidence: number;
  proba: Record<string, number>;
  modelUsed: string;
}> => {
  // Try real API first
  if (API_AVAILABLE) {
    try {
      const body = {
        sleep_hours:   log.sleep_hours,
        water_glasses: log.water_glasses,
        work_hours:    log.work_hours,
        screen_time:   log.screen_time,
        caffeine:      log.caffeine,
        sugar_score:   log.sugar_score,
        protein_score: log.protein_score,
        activity:      log.activity,
        exam_week:     log.exam_week,
        breakfast:     log.breakfast,
        lunch:         log.lunch,
        snack:         log.snack,
        dinner:        log.dinner,
        age:           profile.age,
        gender:        profile.gender,
        occupation:    profile.occupation,
        diet_type:     profile.diet_type,
        city:          profile.city,
      };
      const res  = await fetch(`${ML_API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      return {
        scores: {
          stress:    data.stress_est,
          bfi:       data.bfi,
          attention: data.attention,
          mes:       data.mes,
        },
        shapData: data.shap_data,
        stressClass: data.stress_class,
        confidence:  data.confidence,
        proba:       data.proba,
        modelUsed:   data.model_used,
      };
    } catch (err) {
      console.warn('API predict failed, using fallback:', err);
    }
  }
  // Fallback to formula
  const scores = predictScoresFallback(log);
  const shapData = getShapFallback(log);
  return {
    scores,
    shapData,
    stressClass: (scores.stress ?? 50) > 70 ? 'High'
               : (scores.stress ?? 50) > 40 ? 'Medium' : 'Low',
    confidence: 75,
    proba: { Low: 20, Medium: 45, High: 35 },
    modelUsed: 'fallback',
  };
};

export const fetchRagContext = async (query: string, k = 3): Promise<string[]> => {
  if (!API_AVAILABLE) return [];
  try {
    const res = await fetch(`${ML_API}/rag`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, k }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.chunks as string[];
  } catch { return []; }
};

export const fetchChatContext = async (
  userMessage: string,
  scores: Scores,
  shapData: ShapData[] | null,
  userProfile: UserProfile,
  todayLog: DailyLog,
  chatHistory: { role: string; content: string }[]
): Promise<{ prompt: string; intent: string; ragChunks: string[] }> => {
  if (!API_AVAILABLE) return { prompt: '', intent: 'general_query', ragChunks: [] };
  try {
    const res = await fetch(`${ML_API}/chat-context`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_message:  userMessage,
        scores,
        shap_data:     shapData ?? [],
        user_profile:  userProfile,
        today_log:     todayLog,
        chat_history:  chatHistory.slice(-6),
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { prompt: '', intent: 'general_query', ragChunks: [] };
    const data = await res.json();
    return {
      prompt:    data.prompt,
      intent:    data.intent,
      ragChunks: data.rag_chunks,
    };
  } catch { return { prompt: '', intent: 'general_query', ragChunks: [] }; }
};
