import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  occupation: string;
  diet_type: string;
  city: string;
  profile_complete: boolean;
}

export interface DailyLog {
  sleep_hours: number;
  water_glasses: number;
  work_hours: number;
  screen_time: number;
  caffeine: number;
  sugar_score: number;
  protein_score: number;
  activity: string;
  exam_week: boolean;
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
}

export interface Scores {
  stress: number | null;
  bfi: number | null;
  attention: number | null;
  mes: number | null;
}

export interface ShapData {
  feature: string;
  shap_value: number;
  direction: 'increases' | 'decreases';
  user_value: number | string;
  readable_name: string;
}

export interface ChatMessage {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: string;
    ragChunks?: number;
    shapContext?: any;
    isTyping?: boolean;
    mode?: string;
  };
}

interface AppState {
  userProfile: UserProfile;
  todayLog: DailyLog;
  scores: Scores;
  shapData: ShapData[] | null;
  llmExplanation: string;
  stroopResult: any | null;
  chatHistory: ChatMessage[];
  history: any[];
  predictionMade: boolean;
  weeklyPlan: string;
  theme: 'light' | 'dark';
  
  setUserProfile: (profile: Partial<UserProfile>) => void;
  setTodayLog: (log: Partial<DailyLog>) => void;
  setScores: (scores: Scores) => void;
  setShapData: (data: ShapData[]) => void;
  setLlmExplanation: (text: string) => void;
  setStroopResult: (result: any) => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => void;
  saveDailyLog: () => void;
  setPredictionMade: (made: boolean) => void;
  setWeeklyPlan: (plan: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      userProfile: {
        name: '',
        age: 22,
        gender: 'Male',
        occupation: 'Student',
        diet_type: 'Vegetarian',
        city: 'Bengaluru',
        profile_complete: false,
      },
      todayLog: {
        sleep_hours: 7.0,
        water_glasses: 8,
        work_hours: 8.0,
        screen_time: 6.0,
        caffeine: 2,
        sugar_score: 3,
        protein_score: 5,
        activity: 'Light',
        exam_week: false,
        breakfast: 'Dal chawal',
        lunch: 'Roti sabzi dal',
        snack: 'Fruits',
        dinner: 'Dal chawal',
      },
      scores: {
        stress: null,
        bfi: null,
        attention: null,
        mes: null,
      },
      shapData: null,
      llmExplanation: '',
      stroopResult: null,
      chatHistory: [],
      history: [],
      predictionMade: false,
      weeklyPlan: '',
      theme: 'light',

      setUserProfile: (profile) => set((state) => ({ userProfile: { ...state.userProfile, ...profile } })),
      setTodayLog: (log) => set((state) => ({ todayLog: { ...state.todayLog, ...log } })),
      setScores: (scores) => set({ scores }),
      setShapData: (shapData) => set({ shapData }),
      setLlmExplanation: (llmExplanation) => set({ llmExplanation }),
      setStroopResult: (stroopResult) => set({ stroopResult }),
      addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
      clearChatHistory: () => set({ chatHistory: [] }),
      saveDailyLog: () => set((state) => ({ 
        history: [...state.history, { date: new Date().toISOString(), log: state.todayLog, scores: state.scores }],
        predictionMade: true
      })),
      setPredictionMade: (predictionMade) => set({ predictionMade }),
      setWeeklyPlan: (weeklyPlan) => set({ weeklyPlan }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'neuroflow-storage',
      // Dates get stringified in JSON, so we need to parse them back
    }
  )
);
