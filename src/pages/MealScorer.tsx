import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { INDIAN_FOOD_ITEMS, scoreMealCombination, MEAL_NUTRITION } from '../utils/icmrUtils';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export const MealScorer: React.FC<{ setActiveTab: (tab: string) => void }> = () => {
  const [bf, setBf] = useState('Idli with sambar');
  const [lu, setLu] = useState('Roti sabzi dal');
  const [sn, setSn] = useState('Fruits');
  const [di, setDi] = useState('Dal chawal');
  const [scoreData, setScoreData] = useState<any>(null);

  const mealOptions = INDIAN_FOOD_ITEMS.map(item => ({ value: item, label: item }));

  useEffect(() => {
    setScoreData(scoreMealCombination(bf, lu, sn, di));
  }, [bf, lu, sn, di]);

  const radarData = scoreData ? [
    { subject: 'Sugar Impact (Inv)', A: 10 - scoreData.sugar_score, fullMark: 10 },
    { subject: 'Protein Quality', A: scoreData.protein_score, fullMark: 10 },
    { subject: 'Fiber', A: scoreData.fiber_score, fullMark: 10 },
    { subject: 'B12 Coverage', A: scoreData.b12_coverage ? 10 : 0, fullMark: 10 },
    { subject: 'Iron Coverage', A: scoreData.iron_coverage ? 10 : 0, fullMark: 10 },
  ] : [];

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'var(--color-score-good)';
    if (score >= 5) return 'var(--color-score-warn)';
    return 'var(--color-score-danger)';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Cognitive Meal Planner" subtitle="Rate any Indian meal combination for brain performance." showScores={false} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-primary)] pl-3">
              Build Your Day
            </h3>
            <div className="flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-4 md:gap-6">
              <Select label="Breakfast" options={mealOptions} value={bf} onChange={setBf} />
              <Select label="Lunch" options={mealOptions} value={lu} onChange={setLu} />
              <Select label="Snack" options={mealOptions} value={sn} onChange={setSn} />
              <Select label="Dinner" options={mealOptions} value={di} onChange={setDi} />
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-4 border-l-4 border-[var(--color-brand-secondary)] pl-3">
              Top 5 Cognitive Foods
            </h3>
            <div className="flex flex-col gap-3">
              {[
                { name: 'Oats with banana', score: 9.5, desc: 'Slow-release energy prevents brain fog.' },
                { name: 'Salad with paneer', score: 9.0, desc: 'High protein and antioxidants protect brain cells.' },
                { name: 'Sprouts', score: 8.8, desc: 'Rich in enzymes and vitamins for optimal brain function.' },
                { name: 'Nuts (almonds/walnuts)', score: 8.5, desc: 'Omega-3s in walnuts are crucial for brain structure.' },
                { name: 'South Indian thali', score: 8.2, desc: 'Diverse nutrients support overall brain health.' },
              ].map((food, idx) => (
                <div key={idx} className="flex items-start justify-between py-3 border-b border-[var(--color-border-light)] last:border-0">
                  <div className="flex flex-col">
                    <span className="font-sans font-medium text-[var(--color-text-primary)]">{food.name}</span>
                    <span className="text-xs text-[var(--color-text-secondary)] mt-1">{food.desc}</span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--color-score-good)] bg-[rgba(16,185,129,0.1)] px-2 py-1 rounded-full">
                    {food.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 lg:sticky lg:top-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 text-center">
              Cognitive Impact Score
            </h3>
            
            {scoreData && (
              <>
                <div className="flex flex-col items-center justify-center mb-8">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="96" cy="96" r="80" stroke="var(--color-bg-input)" strokeWidth="16" fill="none" />
                      <circle 
                        cx="96" cy="96" r="80" 
                        stroke={getScoreColor(scoreData.total_score)} 
                        strokeWidth="16" 
                        fill="none" 
                        strokeDasharray={2 * Math.PI * 80} 
                        strokeDashoffset={(2 * Math.PI * 80) - ((scoreData.total_score / 10) * (2 * Math.PI * 80))} 
                        strokeLinecap="round" 
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono text-5xl font-bold" style={{ color: getScoreColor(scoreData.total_score) }}>
                        {scoreData.total_score}
                      </span>
                      <span className="text-xs font-sans text-[var(--color-text-muted)] uppercase tracking-wider mt-1">/ 10</span>
                    </div>
                  </div>
                  <span className="mt-4 font-sans font-medium text-[var(--color-text-primary)] px-4 py-1.5 rounded-full bg-[var(--color-bg-input)]">
                    {scoreData.verdict}
                  </span>
                </div>

                <div className="h-[250px] w-full mb-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                      <PolarGrid stroke="var(--color-border-light)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 11, fontFamily: 'var(--font-sans)' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)', boxShadow: 'var(--shadow-card-hover)' }}
                        itemStyle={{ fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                      />
                      <Radar name="Score" dataKey="A" stroke={getScoreColor(scoreData.total_score)} fill={getScoreColor(scoreData.total_score)} fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col gap-4">
                  <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2">
                    Specific Insights
                  </h4>
                  <ul className="space-y-3">
                    {scoreData.insights.map((insight: string, idx: number) => (
                      <li key={idx} className="flex gap-3 text-sm text-[var(--color-text-secondary)]">
                        <span className="text-[var(--color-brand-primary)] font-bold">✓</span>
                        {insight}
                      </li>
                    ))}
                  </ul>

                  {scoreData.improvement_tips.length > 0 && (
                    <>
                      <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2 mt-4">
                        Improvement Tips
                      </h4>
                      <ul className="space-y-3">
                        {scoreData.improvement_tips.map((tip: string, idx: number) => (
                          <li key={idx} className="flex gap-3 text-sm text-[var(--color-score-warn)]">
                            <span className="font-bold">!</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
