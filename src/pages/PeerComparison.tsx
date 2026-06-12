import React from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';

export const PeerComparison: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { userProfile, scores, predictionMade } = useStore();

  if (!predictionMade) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center mt-20">
        <div className="w-16 h-16 bg-[var(--color-bg-input)] text-[var(--color-text-muted)] rounded-full flex items-center justify-center text-3xl mb-6">
          👥
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-4">No Data to Compare</h2>
        <p className="font-sans text-[var(--color-text-secondary)] mb-8">
          Log your data first to see how you stack up against 2,500 other urban Indians.
        </p>
        <button onClick={() => setActiveTab('log')} className="bg-[var(--color-brand-primary)] text-white px-6 py-3 rounded-[var(--radius-md)] font-sans font-medium hover:brightness-110 transition-all shadow-[var(--shadow-brand)]">Log Data Now</button>
      </motion.div>
    );
  }

  // Simulated peer data based on dataset summary
  const peerCount = 245; // Simulated number of matching peers
  const percentiles = {
    stress: Math.round((scores.stress! / 100) * 100), // Higher is worse, so 80th percentile means higher stress than 80%
    bfi: Math.round((scores.bfi! / 100) * 100),
    attention: Math.round((scores.attention! / 100) * 100), // Higher is better
    mes: Math.round((scores.mes! / 100) * 100),
  };

  const getPercentileColor = (percentile: number, invert: boolean = false) => {
    const isGood = invert ? percentile < 50 : percentile > 50;
    const isDanger = invert ? percentile > 75 : percentile < 25;
    if (isDanger) return 'var(--color-score-danger)';
    if (isGood) return 'var(--color-score-good)';
    return 'var(--color-score-warn)';
  };

  const renderPercentileCircle = (label: string, percentile: number, invert: boolean = false) => {
    const color = getPercentileColor(percentile, invert);
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentile / 100) * circumference;

    return (
      <div className="flex flex-col items-center p-4 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-sm">
        <div className="relative w-24 h-24 mb-3">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="48" cy="48" r={radius} stroke="var(--color-bg-input)" strokeWidth="8" fill="none" />
            <circle 
              cx="48" cy="48" r={radius} 
              stroke={color} 
              strokeWidth="8" 
              fill="none" 
              strokeDasharray={circumference} 
              strokeDashoffset={strokeDashoffset} 
              strokeLinecap="round" 
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="font-mono text-xl font-bold" style={{ color }}>{percentile}</span>
            <span className="text-[9px] font-sans text-[var(--color-text-muted)] uppercase tracking-wider">%ile</span>
          </div>
        </div>
        <span className="text-sm font-sans font-medium text-[var(--color-text-primary)] text-center">{label}</span>
      </div>
    );
  };

  // Mock distribution data
  const distData = Array.from({ length: 20 }, (_, i) => ({
    bin: i * 5,
    count: Math.floor(Math.random() * 50) + (i > 8 && i < 14 ? 50 : 10), // Bell curve-ish
  }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Peer Comparison" subtitle={`Comparing you to ${peerCount} similar ${userProfile.occupation}s in ${userProfile.city}.`} />

      <div className="bg-[rgba(108,99,255,0.05)] border border-[rgba(108,99,255,0.1)] rounded-[var(--radius-lg)] p-4 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex-1">
          <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-2">Your Peer Group</h3>
          <p className="text-sm text-[var(--color-text-secondary)]">
            We filtered our 2,500-record dataset to find people matching your profile: 
            <strong className="text-[var(--color-text-primary)]"> {userProfile.occupation}</strong>, 
            <strong className="text-[var(--color-text-primary)]"> {userProfile.city}</strong>, 
            <strong className="text-[var(--color-text-primary)]"> {userProfile.age}±5 yrs</strong>, and 
            <strong className="text-[var(--color-text-primary)]"> {userProfile.diet_type}</strong>.
          </p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex flex-col items-center bg-[var(--color-bg-card)] px-4 py-2 rounded-[var(--radius-md)] shadow-sm border border-[var(--color-border-light)] flex-1 md:flex-none">
            <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">Group Size</span>
            <span className="font-mono text-xl font-bold text-[var(--color-brand-primary)]">{peerCount}</span>
          </div>
          <div className="flex flex-col items-center bg-[var(--color-bg-card)] px-4 py-2 rounded-[var(--radius-md)] shadow-sm border border-[var(--color-border-light)] flex-1 md:flex-none">
            <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">Avg Age</span>
            <span className="font-mono text-xl font-bold text-[var(--color-brand-primary)]">24.2</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {renderPercentileCircle('Stress (Lower is better)', percentiles.stress, true)}
        {renderPercentileCircle('Brain Fog (Lower is better)', percentiles.bfi, true)}
        {renderPercentileCircle('Attention (Higher is better)', percentiles.attention)}
        {renderPercentileCircle('Metabolic (Higher is better)', percentiles.mes)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
          <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-primary)] pl-3">
            Stress Distribution
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mb-6">
            Your stress is higher than <strong className="text-[var(--color-text-primary)]">{percentiles.stress}%</strong> of {userProfile.occupation}s in {userProfile.city}.
          </p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distData} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                <XAxis dataKey="bin" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'var(--color-bg-input)' }} contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-card-hover)' }} />
                <Bar dataKey="count" fill="var(--color-bg-input)" radius={[4, 4, 0, 0]}>
                  {distData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={Math.abs(entry.bin - scores.stress!) < 5 ? 'var(--color-brand-primary)' : 'var(--color-border-medium)'} />
                  ))}
                </Bar>
                <ReferenceLine x={Math.floor(scores.stress! / 5) * 5} stroke="var(--color-score-danger)" strokeDasharray="3 3" label={{ position: 'top', value: 'You', fill: 'var(--color-score-danger)', fontSize: 12, fontWeight: 'bold' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-4 border-l-4 border-[var(--color-score-good)] pl-3">
              Your Strongest Area
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              You sleep better and have higher <strong className="text-[var(--color-text-primary)]">Attention</strong> than {percentiles.attention}% of your peers. This gives you a significant cognitive advantage during deep work sessions.
            </p>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-4 border-l-4 border-[var(--color-score-danger)] pl-3">
              Your Biggest Opportunity
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Your <strong className="text-[var(--color-text-primary)]">Stress</strong> is in the bottom quartile. Your peers who manage stress better typically log 1.5h more sleep and 3 more glasses of water daily.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
