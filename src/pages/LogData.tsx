import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader, AlertBanner } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { Select } from '../components/ui/Select';
import { INDIAN_FOOD_ITEMS, scoreMealCombination } from '../utils/icmrUtils';
import { predictScoresFallback, getShapFallback, predictScoresFromAPI, fetchRagContext } from '../utils/mlUtils';
import { generateExplanationPrompt, callLLM } from '../utils/llmUtils';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

export const LogData: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { todayLog, setTodayLog, setScores, setShapData, setLlmExplanation, saveDailyLog, userProfile, setPredictionMade } = useStore();
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');

  const mealOptions = INDIAN_FOOD_ITEMS.map(item => ({ value: item, label: item }));

  const handlePredict = async () => {
    setLoading(true);
    setLoadingMsg('Running AI analysis...');

    try {
      // 1. Call real API (falls back to formula automatically)
      const result = await predictScoresFromAPI(todayLog, userProfile);

      // 2. Store results
      setScores(result.scores);
      setShapData(result.shapData);
      setPredictionMade(true);

      // 3. Show model used
      if (result.modelUsed === 'XGBoost') {
        console.log(`✅ Real Ensemble prediction | Stress: ${result.stressClass} | Confidence: ${result.confidence}%`);
      }

      // 4. Fetch RAG context for explanation
      setLoadingMsg('Retrieving health knowledge...');
      const ragChunks = await fetchRagContext(
        `stress ${result.stressClass} sleep ${todayLog.sleep_hours}h work ${todayLog.work_hours}h`, 3
      );

      // 5. Build enhanced LLM prompt with RAG context
      setLoadingMsg('Generating explanation...');
      const ragContext = ragChunks.length > 0
        ? '\n\nRELEVANT HEALTH KNOWLEDGE:\n' + ragChunks.join('\n\n---\n\n')
        : '';

      const prompt = generateExplanationPrompt() + ragContext;
      const explanation = await callLLM(prompt);
      setLlmExplanation(explanation);

      // 6. Save log
      saveDailyLog();

      // 7. Celebrate
      setLoadingMsg('');
      confetti({ particleCount: 100, spread: 70,
                 origin: { y: 0.6 }, colors: ['#6C63FF','#4ECDC4','#FF6B6B'] });
      setTimeout(() => setActiveTab('dashboard'), 2000);

    } catch (err) {
      console.error('Prediction error:', err);
      setLoadingMsg('');
    } finally {
      setLoading(false);
    }
  };

  // Live preview scores
  const liveScores = predictScoresFallback(todayLog);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Log Data" subtitle="Spend 2 minutes logging your day to get AI insights." showScores={false} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-primary)] pl-3">
              Today's Lifestyle
            </h3>
            
            <div className="flex flex-col gap-6">
              <Slider 
                label="Sleep Hours" 
                min={3} max={10} step={0.5} 
                value={todayLog.sleep_hours} 
                onChange={(v) => setTodayLog({ sleep_hours: v })} 
                statusText={todayLog.sleep_hours < 7 ? `${todayLog.sleep_hours}h — below target` : `${todayLog.sleep_hours}h — optimal`}
                statusColor={todayLog.sleep_hours < 7 ? 'danger' : 'good'}
              />
              <Slider 
                label="Water (Glasses)" 
                min={1} max={15} 
                value={todayLog.water_glasses} 
                onChange={(v) => setTodayLog({ water_glasses: v })} 
                statusText={todayLog.water_glasses < 8 ? `${todayLog.water_glasses} glasses — ${8 - todayLog.water_glasses} below target` : `${todayLog.water_glasses} glasses — hydrated`}
                statusColor={todayLog.water_glasses < 8 ? 'warning' : 'good'}
              />
              <Slider 
                label="Work Hours" 
                min={2} max={16} step={0.5} 
                value={todayLog.work_hours} 
                onChange={(v) => setTodayLog({ work_hours: v })} 
                statusText={todayLog.work_hours > 9 ? `${todayLog.work_hours}h — ${todayLog.work_hours - 8}h overload` : `${todayLog.work_hours}h — balanced`}
                statusColor={todayLog.work_hours > 9 ? 'danger' : 'good'}
              />
              <Slider 
                label="Screen Time" 
                min={1} max={16} step={0.5} 
                value={todayLog.screen_time} 
                onChange={(v) => setTodayLog({ screen_time: v })} 
              />
              <Slider 
                label="Caffeine (Cups)" 
                min={0} max={8} 
                value={todayLog.caffeine} 
                onChange={(v) => setTodayLog({ caffeine: v })} 
              />
              
              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-sans font-medium text-[var(--color-text-primary)]">Physical Activity</label>
                <div className="flex flex-wrap gap-2">
                  {['Sedentary', 'Light', 'Moderate', 'Vigorous'].map((act) => (
                    <button
                      key={act}
                      onClick={() => setTodayLog({ activity: act })}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${todayLog.activity === act ? 'bg-[var(--color-brand-primary)] text-white shadow-md' : 'bg-[var(--color-bg-input)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border-light)]'}`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-2 bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)]">
                <div className="flex flex-col">
                  <span className="text-sm font-sans font-medium text-[var(--color-text-primary)]">Exam / Deadline Week</span>
                  <span className="text-xs text-[var(--color-text-muted)]">Are you under unusual pressure?</span>
                </div>
                <button 
                  onClick={() => setTodayLog({ exam_week: !todayLog.exam_week })}
                  className={`w-12 h-6 rounded-full relative transition-colors ${todayLog.exam_week ? 'bg-[var(--color-score-danger)]' : 'bg-[var(--color-border-medium)]'}`}
                >
                  <div className={`w-4 h-4 bg-[var(--color-bg-card)] rounded-full absolute top-1 transition-transform ${todayLog.exam_week ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-secondary)] pl-3">
              Today's Meals
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              <Select label="Breakfast" options={mealOptions} value={todayLog.breakfast} onChange={(v) => setTodayLog({ breakfast: v })} />
              <Select label="Lunch" options={mealOptions} value={todayLog.lunch} onChange={(v) => setTodayLog({ lunch: v })} />
              <Select label="Snack" options={mealOptions} value={todayLog.snack} onChange={(v) => setTodayLog({ snack: v })} />
              <Select label="Dinner" options={mealOptions} value={todayLog.dinner} onChange={(v) => setTodayLog({ dinner: v })} />
            </div>
            
            {/* Hidden sliders for sugar/protein to keep state consistent with ML logic */}
            <div className="mt-6 pt-6 border-t border-[var(--color-border-light)]">
              <p className="text-xs text-[var(--color-text-muted)] mb-4">Manual overrides (usually inferred from meals)</p>
              <div className="grid grid-cols-2 gap-4">
                <Slider label="Sugar Score" min={0} max={10} value={todayLog.sugar_score} onChange={(v) => setTodayLog({ sugar_score: v })} />
                <Slider label="Protein Score" min={0} max={10} value={todayLog.protein_score} onChange={(v) => setTodayLog({ protein_score: v })} />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 lg:sticky lg:top-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-2">Live Preview</h3>
            <p className="text-xs text-[var(--color-text-muted)] mb-6">Scores update in real-time as you adjust your habits.</p>
            
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex justify-between items-center border-b border-[var(--color-border-light)] pb-2">
                <span className="text-sm text-[var(--color-text-secondary)]">Stress</span>
                <span className={`font-mono font-medium ${liveScores.stress! > 70 ? 'text-[var(--color-score-danger)]' : 'text-[var(--color-text-primary)]'}`}>{liveScores.stress}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--color-border-light)] pb-2">
                <span className="text-sm text-[var(--color-text-secondary)]">Brain Fog</span>
                <span className={`font-mono font-medium ${liveScores.bfi! > 60 ? 'text-[var(--color-score-danger)]' : 'text-[var(--color-text-primary)]'}`}>{liveScores.bfi}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--color-border-light)] pb-2">
                <span className="text-sm text-[var(--color-text-secondary)]">Attention</span>
                <span className={`font-mono font-medium ${liveScores.attention! < 40 ? 'text-[var(--color-score-danger)]' : 'text-[var(--color-text-primary)]'}`}>{liveScores.attention}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--color-border-light)] pb-2">
                <span className="text-sm text-[var(--color-text-secondary)]">Metabolic</span>
                <span className={`font-mono font-medium ${liveScores.mes! < 40 ? 'text-[var(--color-score-danger)]' : 'text-[var(--color-text-primary)]'}`}>{liveScores.mes}</span>
              </div>
            </div>

            <Button 
              size="lg" 
              className="w-full py-4 text-base shadow-[var(--shadow-brand)] hover:-translate-y-1 transition-transform"
              onClick={handlePredict}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {loadingMsg || 'Analyzing...'}
                </span>
              ) : (
                "Run Full AI Analysis"
              )}
            </Button>
            <p className="text-center text-[10px] text-[var(--color-text-muted)] mt-3">
              Runs CatBoost + XGBoost Ensemble, extracts SHAP values, and triggers X-RAG explanation.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
