import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader, AlertBanner } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { generateBurnoutPlanPrompt, callLLM } from '../utils/llmUtils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';

export const BurnoutAlert: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { history, weeklyPlan, setWeeklyPlan, predictionMade } = useStore();
  const [loading, setLoading] = useState(false);

  if (history.length < 5 && !predictionMade) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center mt-20">
        <div className="w-16 h-16 bg-[var(--color-bg-input)] text-[var(--color-text-muted)] rounded-full flex items-center justify-center text-3xl mb-6">
          ⚠️
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-4">Burnout Detection Locked</h2>
        <p className="font-sans text-[var(--color-text-secondary)] mb-8">
          Log your data for at least 5 days to unlock burnout detection and personalized recovery plans.
        </p>
        <div className="w-full bg-[var(--color-bg-input)] rounded-full h-2 mb-4 overflow-hidden">
          <div className="bg-[var(--color-brand-primary)] h-full" style={{ width: `${(history.length / 5) * 100}%` }} />
        </div>
        <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-8">{history.length}/5 days logged</p>
        <Button onClick={() => setActiveTab('log')}>Log Data Now</Button>
      </motion.div>
    );
  }

  // Simulated burnout risk calculation
  const riskScore = 78; // High risk for demo purposes
  const getRiskColor = (score: number) => {
    if (score < 30) return 'var(--color-score-good)';
    if (score < 60) return 'var(--color-score-warn)';
    if (score < 80) return 'var(--color-score-danger)';
    return '#991B1B'; // Dark red
  };

  const trendData = [
    { date: 'Mon', stress: 65, bfi: 50, sleep: 7, work: 8 },
    { date: 'Tue', stress: 70, bfi: 55, sleep: 6.5, work: 9 },
    { date: 'Wed', stress: 60, bfi: 45, sleep: 7, work: 8 },
    { date: 'Thu', stress: 85, bfi: 75, sleep: 4.5, work: 12 }, // Change point
    { date: 'Fri', stress: 90, bfi: 80, sleep: 5, work: 11 },
    { date: 'Sat', stress: 88, bfi: 78, sleep: 5.5, work: 10 },
    { date: 'Sun', stress: 85, bfi: 75, sleep: 6, work: 9 },
  ];

  const handleGeneratePlan = async () => {
    setLoading(true);
    const prompt = generateBurnoutPlanPrompt();
    const plan = await callLLM(prompt);
    setWeeklyPlan(plan);
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Burnout Alert" subtitle="Early detection and recovery planning based on your 7-day trajectory." showScores={false} />

      {riskScore > 60 && (
        <AlertBanner message="High Burnout Risk Detected. Your recent trajectory shows a significant spike in stress and cognitive fatigue." level="danger" />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-primary)] pl-3">
              Trajectory Analysis
            </h3>
            <div className="h-[250px] md:h-[300px] w-full overflow-x-auto custom-scrollbar">
              <div className="min-w-[500px] h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} domain={[0, 100]} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} domain={[0, 16]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)', boxShadow: 'var(--shadow-card-hover)' }}
                      itemStyle={{ fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                    />
                    <ReferenceLine x="Thu" stroke="var(--color-score-danger)" strokeDasharray="3 3" label={{ position: 'top', value: 'Stress Spike Detected', fill: 'var(--color-score-danger)', fontSize: 12, fontWeight: 'bold' }} yAxisId="left" />
                    <Line yAxisId="left" type="monotone" dataKey="stress" name="Stress" stroke="var(--color-score-danger)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line yAxisId="left" type="monotone" dataKey="bfi" name="Brain Fog" stroke="var(--color-brand-primary)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line yAxisId="right" type="monotone" dataKey="work" name="Work Hours" stroke="var(--color-score-warn)" strokeWidth={2.5} strokeDasharray="5 5" dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="sleep" name="Sleep Hours" stroke="var(--color-score-good)" strokeWidth={2.5} strokeDasharray="5 5" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-secondary)] pl-3">
              Risk Factors Breakdown
            </h3>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[400px]">
                <thead>
                  <tr className="bg-[var(--color-bg-input)] text-[var(--color-text-muted)] text-xs uppercase tracking-wider font-sans font-medium">
                    <th className="p-3 rounded-tl-[var(--radius-md)]">Factor</th>
                    <th className="p-3">Contribution</th>
                    <th className="p-3">Your Value (Avg)</th>
                    <th className="p-3 rounded-tr-[var(--radius-md)]">Safe Threshold</th>
                  </tr>
                </thead>
                <tbody className="font-sans text-sm">
                  <tr className="border-b border-[var(--color-border-light)] bg-[rgba(239,68,68,0.05)]">
                    <td className="p-3 font-medium text-[var(--color-text-primary)]">Sleep Deficit</td>
                    <td className="p-3 text-[var(--color-score-danger)] font-bold">High (42%)</td>
                    <td className="p-3 font-mono">5.2h</td>
                    <td className="p-3 font-mono text-[var(--color-text-muted)]">&gt; 7.0h</td>
                  </tr>
                  <tr className="border-b border-[var(--color-border-light)] bg-[rgba(245,158,11,0.05)]">
                    <td className="p-3 font-medium text-[var(--color-text-primary)]">Work Overload</td>
                    <td className="p-3 text-[var(--color-score-warn)] font-bold">Medium (28%)</td>
                    <td className="p-3 font-mono">10.5h</td>
                    <td className="p-3 font-mono text-[var(--color-text-muted)]">&lt; 9.0h</td>
                  </tr>
                  <tr className="border-b border-[var(--color-border-light)]">
                    <td className="p-3 font-medium text-[var(--color-text-primary)]">Sugar Intake</td>
                    <td className="p-3 text-[var(--color-text-secondary)] font-bold">Low (15%)</td>
                    <td className="p-3 font-mono">6/10</td>
                    <td className="p-3 font-mono text-[var(--color-text-muted)]">&lt; 4/10</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 lg:sticky lg:top-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 text-center">
              Burnout Risk Score
            </h3>
            
            <div className="flex flex-col items-center justify-center mb-8">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="80" stroke="var(--color-bg-input)" strokeWidth="16" fill="none" />
                  <circle 
                    cx="96" cy="96" r="80" 
                    stroke={getRiskColor(riskScore)} 
                    strokeWidth="16" 
                    fill="none" 
                    strokeDasharray={2 * Math.PI * 80} 
                    strokeDashoffset={(2 * Math.PI * 80) - ((riskScore / 100) * (2 * Math.PI * 80))} 
                    strokeLinecap="round" 
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-5xl font-bold" style={{ color: getRiskColor(riskScore) }}>
                    {riskScore}
                  </span>
                  <span className="text-xs font-sans text-[var(--color-text-muted)] uppercase tracking-wider mt-1">/ 100</span>
                </div>
              </div>
              <span className="mt-4 font-sans font-medium text-[var(--color-score-danger)] px-4 py-1.5 rounded-full bg-[rgba(239,68,68,0.1)]">
                High Risk Detected
              </span>
            </div>

            <div className="border-t border-[var(--color-border-light)] pt-6 mb-6">
              <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-4">
                Immediate Recovery Actions
              </h4>
              <ul className="space-y-4">
                <li className="flex flex-col gap-1">
                  <span className="font-sans font-semibold text-sm text-[var(--color-text-primary)]">1. Hard Stop at 6 PM</span>
                  <span className="text-xs text-[var(--color-text-secondary)]">Your work hours are the primary driver of this spike. Disconnect completely.</span>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-sans font-semibold text-sm text-[var(--color-text-primary)]">2. Magnesium-Rich Dinner</span>
                  <span className="text-xs text-[var(--color-text-secondary)]">Opt for spinach or pumpkin seeds to lower cortisol before bed.</span>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-sans font-semibold text-sm text-[var(--color-text-primary)]">3. No Screens After 9 PM</span>
                  <span className="text-xs text-[var(--color-text-secondary)]">Your sleep architecture is currently compromised.</span>
                </li>
              </ul>
            </div>

            {weeklyPlan ? (
              <div className="bg-[rgba(108,99,255,0.05)] border border-[rgba(108,99,255,0.1)] rounded-[var(--radius-md)] p-4">
                <h4 className="font-sans font-semibold text-sm text-[var(--color-brand-primary)] mb-2">Your 5-Day Recovery Plan</h4>
                <pre className="font-sans text-xs text-[var(--color-text-primary)] whitespace-pre-wrap leading-relaxed">
                  {weeklyPlan}
                </pre>
              </div>
            ) : (
              <Button className="w-full" onClick={handleGeneratePlan} disabled={loading}>
                {loading ? 'Generating Plan...' : 'Generate 5-Day Recovery Plan →'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
