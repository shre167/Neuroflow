import React from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { ScoreCard, cn } from '../components/ui/ScoreCard';
import { Button } from '../components/ui/Button';
import { getScoreStatus } from '../utils/mlUtils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { motion } from 'framer-motion';

export const Dashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { userProfile, scores, predictionMade, shapData, llmExplanation } = useStore();

  if (!predictionMade) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center mt-20">
        <div className="w-20 h-20 bg-[var(--color-brand-primary)] text-white rounded-full flex items-center justify-center text-4xl mb-8 shadow-[var(--shadow-brand)]">
          🧠
        </div>
        <h1 className="font-playfair text-5xl font-semibold text-[var(--color-text-primary)] mb-4">
          Good morning, {userProfile.name || 'User'}
        </h1>
        <p className="font-sans text-lg text-[var(--color-text-secondary)] mb-12 max-w-lg">
          Welcome to NeuroFlow. I'm your AI health companion. Log your data to get your daily cognitive and metabolic insights.
        </p>
        
        <div className="flex flex-col gap-4 w-full max-w-md text-left mb-12">
          <div className="flex items-center gap-4 bg-[var(--color-bg-card)] p-4 rounded-[var(--radius-lg)] border border-[var(--color-border-light)] shadow-sm">
            <div className="w-8 h-8 rounded-full bg-[var(--color-bg-input)] flex items-center justify-center font-mono text-sm text-[var(--color-brand-primary)]">1</div>
            <span className="font-sans text-[var(--color-text-primary)] font-medium">Log today's lifestyle & meals</span>
          </div>
          <div className="flex items-center gap-4 bg-[var(--color-bg-card)] p-4 rounded-[var(--radius-lg)] border border-[var(--color-border-light)] shadow-sm opacity-70">
            <div className="w-8 h-8 rounded-full bg-[var(--color-bg-input)] flex items-center justify-center font-mono text-sm text-[var(--color-text-muted)]">2</div>
            <span className="font-sans text-[var(--color-text-primary)] font-medium">Get AI predictions & SHAP insights</span>
          </div>
          <div className="flex items-center gap-4 bg-[var(--color-bg-card)] p-4 rounded-[var(--radius-lg)] border border-[var(--color-border-light)] shadow-sm opacity-70">
            <div className="w-8 h-8 rounded-full bg-[var(--color-bg-input)] flex items-center justify-center font-mono text-sm text-[var(--color-text-muted)]">3</div>
            <span className="font-sans text-[var(--color-text-primary)] font-medium">Take the Stroop brain test</span>
          </div>
        </div>

        <Button size="lg" onClick={() => setActiveTab('log')} className="animate-pulse">
          Start by logging today's data →
        </Button>
      </motion.div>
    );
  }

  // Mock trend data
  const trendData = [
    { date: 'Mon', stress: 65, bfi: 50, attention: 55, mes: 60 },
    { date: 'Tue', stress: 70, bfi: 55, attention: 50, mes: 58 },
    { date: 'Wed', stress: 60, bfi: 45, attention: 65, mes: 65 },
    { date: 'Thu', stress: 55, bfi: 40, attention: 70, mes: 68 },
    { date: 'Fri', stress: 45, bfi: 35, attention: 75, mes: 72 },
    { date: 'Sat', stress: 40, bfi: 30, attention: 80, mes: 75 },
    { date: 'Today', stress: scores.stress, bfi: scores.bfi, attention: scores.attention, mes: scores.mes },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Dashboard" subtitle="Your cognitive and metabolic snapshot for today." />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <ScoreCard title="Stress Score" value={scores.stress!} delta={-5} status={getScoreStatus(scores.stress!, 'stress')} />
        <ScoreCard title="Brain Fog Index" value={scores.bfi!} delta={-2} status={getScoreStatus(scores.bfi!, 'bfi')} />
        <ScoreCard title="Attention Score" value={scores.attention!} delta={4} status={getScoreStatus(scores.attention!, 'attention')} />
        <ScoreCard title="Metabolic Efficiency" value={scores.mes!} delta={1} status={getScoreStatus(scores.mes!, 'mes')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
          <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6">7-Day Trajectory</h3>
          <div className="h-[250px] w-full overflow-x-auto custom-scrollbar">
            <div className="min-w-[500px] h-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-light)" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)', boxShadow: 'var(--shadow-card-hover)' }}
                    itemStyle={{ fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                    labelStyle={{ fontFamily: 'var(--font-sans)', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '4px' }}
                  />
                  <Line type="monotone" dataKey="stress" name="Stress" stroke="var(--color-score-danger)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="bfi" name="Brain Fog" stroke="var(--color-brand-primary)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="attention" name="Attention" stroke="var(--color-score-good)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="mes" name="Metabolic" stroke="var(--color-score-warn)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
          <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6">What's driving your stress</h3>
          <div className="h-[250px] w-full overflow-x-auto custom-scrollbar">
            <div className="min-w-[300px] h-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shapData?.slice(0, 5) || []} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-light)" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="readable_name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} width={100} />
                  <Tooltip 
                    cursor={{ fill: 'var(--color-bg-input)' }}
                    contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)' }}
                  />
                  <Bar dataKey="shap_value" radius={[0, 4, 4, 0]} barSize={24}>
                    {shapData?.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.direction === 'increases' ? 'rgba(239,68,68,0.8)' : 'rgba(16,185,129,0.8)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center font-mono font-bold text-white text-xs shadow-sm">
              NF
            </div>
            <h3 className="font-sans font-semibold text-[var(--color-text-primary)]">AI Insight</h3>
          </div>
          <div className="flex-1 bg-[var(--color-bg-input)] rounded-[var(--radius-md)] p-4 font-sans text-sm text-[var(--color-text-primary)] leading-relaxed mb-4">
            {llmExplanation ? llmExplanation : "Your stress is slightly elevated today, primarily driven by your 5.5h sleep and high sugar intake from breakfast. A 10-minute walk right now would improve blood flow to your prefrontal cortex and lower cortisol."}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setActiveTab('chat')} className="w-full">
            Ask follow-up →
          </Button>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
          <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-4">ICMR Deficiency Flags</h3>
          <div className="flex flex-col gap-3">
            {[
              { name: 'Vitamin D', status: 'Low', color: 'text-[var(--color-score-danger)]', bg: 'bg-[rgba(239,68,68,0.1)]' },
              { name: 'Vitamin B12', status: 'Adequate', color: 'text-[var(--color-score-good)]', bg: 'bg-[rgba(16,185,129,0.1)]' },
              { name: 'Iron', status: 'Adequate', color: 'text-[var(--color-score-good)]', bg: 'bg-[rgba(16,185,129,0.1)]' },
              { name: 'Calcium', status: 'Low', color: 'text-[var(--color-score-warn)]', bg: 'bg-[rgba(245,158,11,0.1)]' },
            ].map((flag) => (
              <div key={flag.name} className="flex items-center justify-between py-2 border-b border-[var(--color-border-light)] last:border-0">
                <span className="font-sans text-sm text-[var(--color-text-secondary)]">{flag.name}</span>
                <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", flag.color, flag.bg)}>
                  {flag.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 flex flex-col justify-center gap-3">
          <Button variant="secondary" className="w-full justify-start" onClick={() => setActiveTab('brain')}>
            🧠 Take Brain Test
          </Button>
          <Button variant="secondary" className="w-full justify-start" onClick={() => setActiveTab('whatif')}>
            🎛️ Run What-If Simulator
          </Button>
          <Button variant="secondary" className="w-full justify-start" onClick={() => setActiveTab('peer')}>
            👥 Compare Peers
          </Button>
          <Button variant="secondary" className="w-full justify-start" onClick={() => setActiveTab('chat')}>
            💬 Ask AI
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
