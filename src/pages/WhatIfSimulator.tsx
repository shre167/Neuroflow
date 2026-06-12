import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { predictScoresFallback } from '../utils/mlUtils';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export const WhatIfSimulator: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { todayLog, scores, predictionMade } = useStore();
  
  const [simLog, setSimLog] = useState(todayLog);
  const [simScores, setSimScores] = useState(scores);

  useEffect(() => {
    if (predictionMade) {
      setSimScores(predictScoresFallback(simLog));
    }
  }, [simLog, predictionMade]);

  if (!predictionMade) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center mt-20">
        <div className="w-16 h-16 bg-[var(--color-bg-input)] text-[var(--color-text-muted)] rounded-full flex items-center justify-center text-3xl mb-6">
          🎛️
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-4">Simulator Locked</h2>
        <p className="font-sans text-[var(--color-text-secondary)] mb-8">
          Log your actual data first to establish a baseline before running simulations.
        </p>
        <Button onClick={() => setActiveTab('log')}>Log Data Now</Button>
      </motion.div>
    );
  }

  const radarData = [
    { subject: 'Stress (Inv)', A: 100 - scores.stress!, B: 100 - simScores.stress!, fullMark: 100 }, // Invert stress so bigger is better on radar
    { subject: 'Brain Fog (Inv)', A: 100 - scores.bfi!, B: 100 - simScores.bfi!, fullMark: 100 },     // Invert BFI
    { subject: 'Attention', A: scores.attention!, B: simScores.attention!, fullMark: 100 },
    { subject: 'Metabolic', A: scores.mes!, B: simScores.mes!, fullMark: 100 },
  ];

  const handleReset = () => setSimLog(todayLog);
  const handleOptimal = () => setSimLog({ ...simLog, sleep_hours: 8, water_glasses: 10, work_hours: 8, sugar_score: 1, screen_time: 4 });

  const renderDelta = (current: number, simulated: number, invert: boolean = false) => {
    const diff = simulated - current;
    if (diff === 0) return <span className="text-[var(--color-text-muted)] font-mono text-sm">No change</span>;
    
    const isGood = invert ? diff < 0 : diff > 0;
    const color = isGood ? 'text-[var(--color-score-good)]' : 'text-[var(--color-score-danger)]';
    const icon = diff > 0 ? '▲' : '▼';
    
    return (
      <span className={`font-mono text-lg font-medium ${color}`}>
        {icon} {Math.abs(diff)}
      </span>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="What-If Simulator" subtitle="See how changing your habits impacts your cognitive and metabolic scores instantly." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-[var(--color-border-light)] pb-4">
              <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] border-l-4 border-[var(--color-brand-primary)] pl-3">
                Adjust Your Habits
              </h3>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleReset} className="flex-1 sm:flex-none">Reset</Button>
                <Button variant="secondary" size="sm" onClick={handleOptimal} className="flex-1 sm:flex-none">Best Case</Button>
              </div>
            </div>
            
            <div className="flex flex-col gap-8">
              <Slider 
                label="Sleep Hours" 
                min={3} max={10} step={0.5} 
                value={simLog.sleep_hours} 
                onChange={(v) => setSimLog({ ...simLog, sleep_hours: v })} 
              />
              <Slider 
                label="Water (Glasses)" 
                min={1} max={15} 
                value={simLog.water_glasses} 
                onChange={(v) => setSimLog({ ...simLog, water_glasses: v })} 
              />
              <Slider 
                label="Work Hours" 
                min={2} max={16} step={0.5} 
                value={simLog.work_hours} 
                onChange={(v) => setSimLog({ ...simLog, work_hours: v })} 
              />
              <Slider 
                label="Sugar Score" 
                min={0} max={10} 
                value={simLog.sugar_score} 
                onChange={(v) => setSimLog({ ...simLog, sugar_score: v })} 
              />
              <Slider 
                label="Screen Time" 
                min={1} max={16} step={0.5} 
                value={simLog.screen_time} 
                onChange={(v) => setSimLog({ ...simLog, screen_time: v })} 
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 lg:sticky lg:top-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-secondary)] pl-3">
              Predicted Impact
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)] flex flex-col">
                <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2">Stress</span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl md:text-2xl text-[var(--color-text-primary)]">{scores.stress} → <span className="font-bold">{simScores.stress}</span></span>
                  {renderDelta(scores.stress!, simScores.stress!, true)}
                </div>
              </div>
              <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)] flex flex-col">
                <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2">Brain Fog</span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl md:text-2xl text-[var(--color-text-primary)]">{scores.bfi} → <span className="font-bold">{simScores.bfi}</span></span>
                  {renderDelta(scores.bfi!, simScores.bfi!, true)}
                </div>
              </div>
              <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)] flex flex-col">
                <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2">Attention</span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl md:text-2xl text-[var(--color-text-primary)]">{scores.attention} → <span className="font-bold">{simScores.attention}</span></span>
                  {renderDelta(scores.attention!, simScores.attention!)}
                </div>
              </div>
              <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)] flex flex-col">
                <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-2">Metabolic</span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl md:text-2xl text-[var(--color-text-primary)]">{scores.mes} → <span className="font-bold">{simScores.mes}</span></span>
                  {renderDelta(scores.mes!, simScores.mes!)}
                </div>
              </div>
            </div>

            <div className="h-[300px] w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="var(--color-border-light)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12, fontFamily: 'var(--font-sans)' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)', boxShadow: 'var(--shadow-card-hover)' }}
                    itemStyle={{ fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                  />
                  <Radar name="Today" dataKey="A" stroke="var(--color-text-muted)" fill="var(--color-text-muted)" fillOpacity={0.2} />
                  <Radar name="Simulated" dataKey="B" stroke="var(--color-brand-primary)" fill="var(--color-brand-primary)" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <Button className="w-full" onClick={() => setActiveTab('chat')}>
              Get AI coaching for this scenario →
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
