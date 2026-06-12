import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { computeBfiFromStroop } from '../utils/mlUtils';
import { motion, AnimatePresence } from 'framer-motion';

const STROOP_ROUNDS = 5;
const COLORS = ['RED', 'BLUE', 'GREEN', 'YELLOW'];
const COLOR_CODES = {
  RED: '#EF4444',
  BLUE: '#3B82F6',
  GREEN: '#10B981',
  YELLOW: '#F59E0B'
};

export const BrainTest: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { setStroopResult, setScores, scores } = useStore();
  
  const [state, setState] = useState<'ready' | 'waiting' | 'stimulus' | 'result' | 'done'>('ready');
  const [round, setRound] = useState(0);
  const [word, setWord] = useState('');
  const [ink, setInk] = useState('');
  const [startTime, setStartTime] = useState(0);
  const [results, setResults] = useState<{rt: number, correct: boolean}[]>([]);
  const [lastResult, setLastResult] = useState<{rt: number, correct: boolean} | null>(null);
  const [countdown, setCountdown] = useState(3);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTest = () => {
    setResults([]);
    setRound(1);
    startWaitingPhase();
  };

  const startWaitingPhase = () => {
    setState('waiting');
    setCountdown(3);
    
    let count = 3;
    timerRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        startStimulusPhase();
      }
    }, 1000);
  };

  const startStimulusPhase = () => {
    const randomWord = COLORS[Math.floor(Math.random() * COLORS.length)];
    let randomInk = COLORS[Math.floor(Math.random() * COLORS.length)];
    // Ensure interference (word != ink)
    while (randomInk === randomWord) {
      randomInk = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    
    setWord(randomWord);
    setInk(randomInk);
    setState('stimulus');
    setStartTime(performance.now());
  };

  const handleTap = (color: string) => {
    if (state !== 'stimulus') return;
    
    const rt = Math.round(performance.now() - startTime);
    const correct = color === ink;
    
    const result = { rt, correct };
    setLastResult(result);
    setResults(prev => [...prev, result]);
    
    setState('result');
    
    setTimeout(() => {
      if (round < STROOP_ROUNDS) {
        setRound(r => r + 1);
        startWaitingPhase();
      } else {
        finishTest([...results, result]);
      }
    }, 1500);
  };

  const finishTest = (finalResults: {rt: number, correct: boolean}[]) => {
    setState('done');
    
    const correctRts = finalResults.filter(r => r.correct).map(r => r.rt);
    const avgRt = correctRts.length > 0 ? Math.round(correctRts.reduce((a, b) => a + b, 0) / correctRts.length) : 1000;
    const bestRt = correctRts.length > 0 ? Math.min(...correctRts) : 1000;
    const errors = finalResults.filter(r => !r.correct).length;
    const accuracy = Math.round(((STROOP_ROUNDS - errors) / STROOP_ROUNDS) * 100);
    
    const bfi = computeBfiFromStroop(avgRt, errors);
    
    setStroopResult({ avgRt, bestRt, accuracy, bfi, raw: finalResults });
    
    // Update global score
    if (scores.bfi !== null) {
      setScores({ ...scores, bfi });
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col min-h-full gap-8 pb-12">
      <PageHeader title="Brain Test" subtitle="A 5-round Stroop reaction time test." showScores={false} />

      <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full">
        
        {state === 'ready' && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-10 text-center w-full">
            <div className="w-20 h-20 bg-[rgba(108,99,255,0.1)] text-[var(--color-brand-primary)] rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ⏱️
            </div>
            <h2 className="font-playfair text-3xl font-semibold text-[var(--color-text-primary)] mb-4">Cognitive Performance Test</h2>
            <p className="font-sans text-[var(--color-text-secondary)] mb-8 max-w-lg mx-auto">
              This test measures your reaction time and cognitive interference. It acts as a scientifically defensible proxy for your Brain Fog Index.
            </p>
            
            <div className="bg-[var(--color-bg-input)] rounded-[var(--radius-md)] p-6 mb-10 text-left max-w-md mx-auto">
              <h4 className="font-sans font-semibold text-[var(--color-text-primary)] mb-3 uppercase tracking-wider text-sm">How it works</h4>
              <ul className="space-y-3 font-sans text-sm text-[var(--color-text-secondary)]">
                <li className="flex gap-3"><span className="text-[var(--color-brand-primary)] font-bold">1.</span> A word will appear on screen.</li>
                <li className="flex gap-3"><span className="text-[var(--color-brand-primary)] font-bold">2.</span> The word might say "RED", but be printed in <span className="text-blue-500 font-bold">BLUE</span> ink.</li>
                <li className="flex gap-3"><span className="text-[var(--color-brand-primary)] font-bold">3.</span> Tap the button matching the <strong>INK COLOR</strong>, not the word.</li>
              </ul>
            </div>

            <Button size="lg" onClick={startTest} className="w-64 text-lg animate-pulse">
              Begin Test
            </Button>
          </motion.div>
        )}

        {(state === 'waiting' || state === 'stimulus' || state === 'result') && (
          <div className="w-full flex flex-col items-center px-4 md:px-0">
            <div className="flex gap-2 mb-8 md:mb-12">
              {Array.from({ length: STROOP_ROUNDS }).map((_, i) => (
                <div 
                  key={i} 
                  className={`w-12 h-2 rounded-full transition-colors ${i < round - 1 ? 'bg-[var(--color-score-good)]' : i === round - 1 ? 'bg-[var(--color-brand-primary)]' : 'bg-[var(--color-border-light)]'}`}
                />
              ))}
            </div>

            <div className="h-48 md:h-64 w-full max-w-lg bg-[var(--color-bg-card)] border-4 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] flex items-center justify-center mb-8 md:mb-12 relative overflow-hidden transition-colors duration-200"
                 style={{ borderColor: state === 'stimulus' ? COLOR_CODES[ink as keyof typeof COLOR_CODES] : 'var(--color-border-light)' }}>
              
              <AnimatePresence mode="wait">
                {state === 'waiting' && (
                  <motion.div key="waiting" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.5, opacity: 0 }} className="text-5xl md:text-6xl font-mono font-bold text-[var(--color-text-muted)]">
                    {countdown}
                  </motion.div>
                )}
                
                {state === 'stimulus' && (
                  <motion.div key="stimulus" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-5xl md:text-7xl font-mono font-bold tracking-widest uppercase" style={{ color: COLOR_CODES[ink as keyof typeof COLOR_CODES] }}>
                    {word}
                  </motion.div>
                )}

                {state === 'result' && lastResult && (
                  <motion.div key="result" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                    <div className={`text-4xl font-sans font-bold mb-2 ${lastResult.correct ? 'text-[var(--color-score-good)]' : 'text-[var(--color-score-danger)]'}`}>
                      {lastResult.correct ? 'Correct!' : 'Wrong'}
                    </div>
                    <div className="text-2xl font-mono text-[var(--color-text-secondary)]">
                      {lastResult.rt}ms
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-4 w-full max-w-2xl">
              {COLORS.map(color => (
                <button
                  key={color}
                  disabled={state !== 'stimulus'}
                  onClick={() => handleTap(color)}
                  className="h-16 md:h-20 rounded-[var(--radius-md)] font-sans font-bold text-white text-lg md:text-xl shadow-md transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                  style={{ backgroundColor: COLOR_CODES[color as keyof typeof COLOR_CODES] }}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {state === 'done' && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-3xl">
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-8 mb-8 text-center">
              <h2 className="font-playfair text-3xl font-semibold text-[var(--color-text-primary)] mb-8">Test Complete</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)]">
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Avg RT</div>
                  <div className="font-mono text-2xl font-medium text-[var(--color-text-primary)]">{Math.round(results.filter(r => r.correct).reduce((a, b) => a + b.rt, 0) / Math.max(1, results.filter(r => r.correct).length))}ms</div>
                </div>
                <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)]">
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Best RT</div>
                  <div className="font-mono text-2xl font-medium text-[var(--color-brand-secondary)]">{Math.min(...results.filter(r => r.correct).map(r => r.rt), 9999)}ms</div>
                </div>
                <div className="bg-[var(--color-bg-input)] p-4 rounded-[var(--radius-md)]">
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Accuracy</div>
                  <div className="font-mono text-2xl font-medium text-[var(--color-text-primary)]">{Math.round((results.filter(r => r.correct).length / STROOP_ROUNDS) * 100)}%</div>
                </div>
                <div className="bg-[rgba(108,99,255,0.1)] p-4 rounded-[var(--radius-md)] border border-[rgba(108,99,255,0.2)]">
                  <div className="text-xs uppercase tracking-wider text-[var(--color-brand-primary)] mb-1">New BFI</div>
                  <div className="font-mono text-3xl font-bold text-[var(--color-brand-primary)]">{computeBfiFromStroop(Math.round(results.filter(r => r.correct).reduce((a, b) => a + b.rt, 0) / Math.max(1, results.filter(r => r.correct).length)), results.filter(r => !r.correct).length)}</div>
                </div>
              </div>

              <Button size="lg" onClick={() => setActiveTab('dashboard')} className="w-full md:w-auto">
                Update Dashboard →
              </Button>
            </div>
          </motion.div>
        )}

      </div>
    </motion.div>
  );
};
