import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { motion } from 'framer-motion';

export const StressHeatmap: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { userProfile, predictionMade } = useStore();
  const [metric, setMetric] = useState('stress');

  if (!predictionMade) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center mt-20">
        <div className="w-16 h-16 bg-[var(--color-bg-input)] text-[var(--color-text-muted)] rounded-full flex items-center justify-center text-3xl mb-6">
          🗺️
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-4">No Data to Map</h2>
        <p className="font-sans text-[var(--color-text-secondary)] mb-8">
          Log your data first to see how your lifestyle combinations affect your stress levels.
        </p>
        <button onClick={() => setActiveTab('log')} className="bg-[var(--color-brand-primary)] text-white px-6 py-3 rounded-[var(--radius-md)] font-sans font-medium hover:brightness-110 transition-all shadow-[var(--shadow-brand)]">Log Data Now</button>
      </motion.div>
    );
  }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const habits = ['Poor Sleep', 'High Work', 'High Sugar', 'Low Water', 'Pressure Week'];

  // Generate mock heatmap data
  const heatmapData = React.useMemo(() => {
    const data = [];
    for (let i = 0; i < days.length; i++) {
      for (let j = 0; j < habits.length; j++) {
        let val = Math.random() * 100;
        if (days[i] === 'Mon' && habits[j] === 'Poor Sleep') val = 95;
        if (days[i] === 'Sat' && habits[j] === 'Low Water') val = 30;
        data.push({
          day: days[i],
          habit: habits[j],
          value: Math.round(val),
          x: i,
          y: j,
        });
      }
    }
    return data;
  }, []);

  const getColor = (value: number) => {
    if (metric === 'stress' || metric === 'bfi') {
      if (value > 70) return 'var(--color-score-danger)';
      if (value > 40) return 'var(--color-score-warn)';
      return 'var(--color-score-good)';
    } else {
      if (value < 40) return 'var(--color-score-danger)';
      if (value < 70) return 'var(--color-score-warn)';
      return 'var(--color-score-good)';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="Stress Heatmap" subtitle="Discover which combinations of days and habits produce the highest stress in your peer group." />

      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="w-full md:w-1/3">
            <Select 
              label="Metric" 
              options={[
                { value: 'stress', label: 'Stress Score' },
                { value: 'bfi', label: 'Brain Fog Index' },
                { value: 'attention', label: 'Attention Score' },
                { value: 'mes', label: 'Metabolic Efficiency' },
              ]} 
              value={metric} 
              onChange={setMetric} 
            />
          </div>
          <div className="w-full md:w-1/3">
            <Select 
              label="Occupation" 
              options={[{ value: userProfile.occupation, label: userProfile.occupation }]} 
              value={userProfile.occupation} 
              onChange={() => {}} 
              disabled
            />
          </div>
          <div className="w-full md:w-1/3">
            <Select 
              label="City" 
              options={[{ value: userProfile.city, label: userProfile.city }]} 
              value={userProfile.city} 
              onChange={() => {}} 
              disabled
            />
          </div>
        </div>

        <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 text-center">
          Average {metric.toUpperCase()} by day and lifestyle factor for {userProfile.occupation}s in {userProfile.city}
        </h3>

        <div className="w-full overflow-x-auto custom-scrollbar pb-4">
          <div className="min-w-[600px]">
            <div className="grid grid-cols-[100px_repeat(7,1fr)] gap-1">
              {/* Header Row */}
              <div className="h-8"></div>
              {days.map(day => (
                <div key={day} className="h-8 flex items-center justify-center text-xs font-medium text-[var(--color-text-secondary)]">
                  {day}
                </div>
              ))}
              
              {/* Data Rows */}
              {habits.map(habit => (
                <React.Fragment key={habit}>
                  <div className="h-12 flex items-center justify-end pr-4 text-xs font-medium text-[var(--color-text-secondary)]">
                    {habit}
                  </div>
                  {days.map(day => {
                    const cellData = heatmapData.find(d => d.day === day && d.habit === habit);
                    return (
                      <div 
                        key={`${day}-${habit}`} 
                        className="h-12 rounded-md flex items-center justify-center text-white text-xs font-bold transition-transform hover:scale-105 cursor-pointer shadow-sm"
                        style={{ backgroundColor: getColor(cellData?.value || 0) }}
                        title={`${day} + ${habit}: ${cellData?.value} ${metric.toUpperCase()}`}
                      >
                        {cellData?.value}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
          <h4 className="font-sans font-semibold text-[var(--color-text-primary)] mb-2 border-l-4 border-[var(--color-score-danger)] pl-3">Peak Stress Combo</h4>
          <p className="text-sm text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">Mondays + Poor Sleep</strong> consistently produce the highest stress scores (95/100) for your demographic.
          </p>
        </div>
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
          <h4 className="font-sans font-semibold text-[var(--color-text-primary)] mb-2 border-l-4 border-[var(--color-score-good)] pl-3">Safest Combo</h4>
          <p className="text-sm text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">Saturdays + Low Water</strong> somehow result in the lowest stress (30/100), likely due to weekend recovery overriding dehydration.
          </p>
        </div>
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-6">
          <h4 className="font-sans font-semibold text-[var(--color-text-primary)] mb-2 border-l-4 border-[var(--color-brand-primary)] pl-3">Your Pattern</h4>
          <p className="text-sm text-[var(--color-text-secondary)]">
            You are currently tracking closest to the <strong className="text-[var(--color-text-primary)]">High Work</strong> row. Focus on boundary setting this week.
          </p>
        </div>
      </div>
    </motion.div>
  );
};
