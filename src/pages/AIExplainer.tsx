import React from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';

export const AIExplainer: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { shapData, llmExplanation, predictionMade } = useStore();

  if (!predictionMade) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center mt-20">
        <div className="w-16 h-16 bg-[var(--color-bg-input)] text-[var(--color-text-muted)] rounded-full flex items-center justify-center text-3xl mb-6">
          📊
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-[var(--color-text-primary)] mb-4">No Data to Explain</h2>
        <p className="font-sans text-[var(--color-text-secondary)] mb-8">
          Log your data first to generate a personalized AI explanation of your cognitive and metabolic scores.
        </p>
        <Button onClick={() => setActiveTab('log')}>Log Data Now</Button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8 pb-12">
      <PageHeader title="AI Explainer" subtitle="A deep dive into the factors driving your scores today." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-6 border-l-4 border-[var(--color-brand-primary)] pl-3">
              What's driving your stress
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">
              This SHAP (SHapley Additive exPlanations) chart shows exactly which of your habits are increasing (red) or decreasing (green) your stress today.
            </p>
            <div className="h-[300px] md:h-[350px] w-full overflow-x-auto custom-scrollbar">
              <div className="min-w-[400px] h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapData || []} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-light)" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="readable_name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} width={120} />
                    <Tooltip 
                      cursor={{ fill: 'var(--color-bg-input)' }}
                      contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderRadius: '8px', border: '1px solid var(--color-border-light)', boxShadow: 'var(--shadow-card-hover)' }}
                      itemStyle={{ fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                      labelStyle={{ fontFamily: 'var(--font-sans)', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '4px' }}
                      formatter={(value: number, name: string, props: any) => {
                        const dir = props.payload.direction === 'increases' ? 'Adds' : 'Removes';
                        return [`${dir} ${value.toFixed(1)} points`, 'Impact'];
                      }}
                    />
                    <Bar dataKey="shap_value" radius={[0, 4, 4, 0]} barSize={28}>
                      {shapData?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.direction === 'increases' ? 'rgba(239,68,68,0.8)' : 'rgba(16,185,129,0.8)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)] mb-2 border-l-4 border-[var(--color-brand-secondary)] pl-3">
              Feature Deep Dives
            </h3>
            
            {shapData?.slice(0, 3).map((feature, idx) => (
              <div key={idx} className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-sm p-5 transition-all hover:shadow-md">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-sans font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${feature.direction === 'increases' ? 'bg-[var(--color-score-danger)]' : 'bg-[var(--color-score-good)]'}`} />
                    {feature.readable_name}
                  </h4>
                  <span className="font-mono text-sm font-medium bg-[var(--color-bg-input)] px-3 py-1 rounded-full text-[var(--color-text-secondary)]">
                    Your value: {feature.user_value}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] mb-4">
                  {feature.direction === 'increases' 
                    ? `This is currently increasing your stress and brain fog. The ICMR recommends optimizing this to improve cognitive function.`
                    : `This is currently helping to lower your stress and improve your attention. Keep it up!`
                  }
                </p>
                <div className="bg-[rgba(108,99,255,0.05)] border border-[rgba(108,99,255,0.1)] rounded-[var(--radius-md)] p-3 text-sm text-[var(--color-brand-primary)] font-medium">
                  Action: {feature.feature === 'sleep_hours' ? 'Aim for 7.5h to 8h of sleep tonight.' : 
                           feature.feature === 'water_glasses' ? 'Drink 2 more glasses of water before 5 PM.' : 
                           feature.feature === 'sugar_score' ? 'Swap your next sugary snack for nuts or a fruit.' : 
                           'Try to optimize this habit tomorrow for better scores.'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 md:p-6 lg:sticky lg:top-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center font-mono font-bold text-white text-lg shadow-sm">
                NF
              </div>
              <h3 className="font-sans font-semibold text-lg text-[var(--color-text-primary)]">AI Summary</h3>
            </div>
            
            <div className="prose prose-sm font-sans text-[var(--color-text-primary)] leading-relaxed mb-6">
              {llmExplanation ? (
                <p>{llmExplanation}</p>
              ) : (
                <p>Your data indicates moderate stress driven by sleep deficit. Your attention is holding up, but metabolic efficiency is dropping due to hydration levels.</p>
              )}
            </div>

            <div className="border-t border-[var(--color-border-light)] pt-6">
              <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-sans font-medium mb-4">
                Recommended Next Steps
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-[var(--color-text-secondary)]">
                  <span className="text-[var(--color-brand-primary)] font-bold">1.</span>
                  Drink 500ml of water right now.
                </li>
                <li className="flex gap-3 text-sm text-[var(--color-text-secondary)]">
                  <span className="text-[var(--color-brand-primary)] font-bold">2.</span>
                  Take a 5-minute screen break.
                </li>
                <li className="flex gap-3 text-sm text-[var(--color-text-secondary)]">
                  <span className="text-[var(--color-brand-primary)] font-bold">3.</span>
                  Aim for bed by 10:30 PM tonight.
                </li>
              </ul>
            </div>

            <Button className="w-full mt-8" onClick={() => setActiveTab('chat')}>
              Discuss this with AI →
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
