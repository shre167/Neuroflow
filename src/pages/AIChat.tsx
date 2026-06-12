import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { generateChatPrompt, callLLM, generateSnapshotPrompt } from '../utils/llmUtils';
import { fetchChatContext } from '../utils/mlUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Activity, Zap, Sparkles, ChevronRight } from 'lucide-react';

const TypewriterText: React.FC<{ text: string; animate?: boolean; onComplete?: () => void; onTick?: () => void }> = ({ text, animate = true, onComplete, onTick }) => {
  const [displayedText, setDisplayedText] = useState(animate ? '' : text);
  const [isComplete, setIsComplete] = useState(!animate);

  useEffect(() => {
    if (!animate) {
      setDisplayedText(text);
      setIsComplete(true);
      return;
    }
    
    setDisplayedText('');
    setIsComplete(false);
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      i++;
      if (onTick) onTick();
      if (i >= text.length) {
        clearInterval(interval);
        setIsComplete(true);
        if (onComplete) onComplete();
      }
    }, 15); // Fast typing speed
    return () => clearInterval(interval);
  }, [text, animate]);

  // Helper to render text with basic markdown-like bolding
  const renderFormattedText = (rawText: string) => {
    const parts = rawText.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold text-[var(--color-text-primary)]">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <span>
      {renderFormattedText(displayedText)}
      {!isComplete && <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-[var(--color-brand-primary)] animate-pulse" />}
    </span>
  );
};

let isFetchingSnapshot = false;

export const AIChat: React.FC = () => {
  const { chatHistory, addChatMessage, clearChatHistory, scores, shapData, userProfile, todayLog } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeIntent, setActiveIntent] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading]);

  useEffect(() => {
    if (chatHistory.length === 0 && !isFetchingSnapshot) {
      isFetchingSnapshot = true;
      const fetchSnapshot = async () => {
        setLoading(true);
        setActiveIntent('Generating cognitive snapshot...');
        try {
          const prompt = generateSnapshotPrompt();
          const response = await callLLM(prompt);
          addChatMessage({
            role: 'bot',
            content: response,
            timestamp: new Date(),
            metadata: { intent: 'cognitive_snapshot' }
          });
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
          isFetchingSnapshot = false;
        }
      };
      fetchSnapshot();
    }
  }, []); // Run once on mount

  const handleSend = async (text: string, mode?: string) => {
    if (!text.trim()) return;
    
    // Add user message
    const userMsg = { role: 'user' as const, content: text, timestamp: new Date(), metadata: { mode } };
    addChatMessage(userMsg);
    setInput('');
    setLoading(true);
    setActiveIntent('Analyzing intent...');

    try {
      // 1. Get RAG-enhanced prompt from backend
      const { prompt, intent, ragChunks } = await fetchChatContext(
        text, scores, shapData, userProfile, todayLog,
        chatHistory.map(m => ({ role: m.role, content: m.content }))
      );

      const displayIntent = intent.toLowerCase().includes('general') 
        ? 'NeuroFlow is thinking...' 
        : intent;
      setActiveIntent(displayIntent);

      // 2. Use backend prompt if available, else use existing prompt builder
      let finalPrompt = prompt.length > 50
        ? prompt
        : generateChatPrompt(text, chatHistory);

      // 3. Call Gemini
      const response = await callLLM(finalPrompt);

      // 4. Add bot message with metadata
      addChatMessage({ 
        role: 'bot' as const, 
        content: response, 
        timestamp: new Date(),
        metadata: {
          intent,
          ragChunks: ragChunks.length
        }
      });
    } catch (err) {
      setActiveIntent('Fallback Mode');
      // Fallback to original flow
      let prompt = generateChatPrompt(text, chatHistory);
      const response = await callLLM(prompt);
      addChatMessage({ role: 'bot' as const, content: response, timestamp: new Date(), metadata: { intent: 'fallback' } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[var(--color-bg-primary)] relative">
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-[var(--color-border-light)] bg-[var(--color-bg-card)] flex items-center justify-between z-10 shadow-sm">
        <div>
          <h1 className="font-playfair text-xl md:text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
            NeuroFlow <span className="text-[var(--color-brand-primary)]">X-RAG Engine</span>
          </h1>
          <p className="font-sans text-xs text-[var(--color-text-secondary)] mt-0.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--color-score-good)] animate-pulse" />
            Explainable AI Assistant Online
          </p>
        </div>
        <button 
          onClick={clearChatHistory}
          className="text-xs font-sans text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors px-3 py-1.5 border border-[var(--color-border-light)] rounded-lg"
        >
          Clear Chat
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto w-full flex flex-col items-center custom-scrollbar scroll-smooth">
        <div className="w-full flex flex-col items-center pb-52 pt-6">
          <AnimatePresence>
            {chatHistory.map((msg, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className={`w-full flex justify-center px-4 py-6 md:py-8 ${msg.role === 'bot' ? 'bg-[var(--color-bg-card)] border-y border-[var(--color-border-light)]' : ''}`}
              >
                <div className="w-full max-w-4xl flex gap-4 md:gap-6">
                  {msg.role === 'bot' ? (
                    <div className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles size={18} className="text-white" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[var(--color-bg-input)] border border-[var(--color-border-light)] flex items-center justify-center shrink-0 text-[var(--color-text-secondary)] font-mono font-bold text-sm">
                      US
                    </div>
                  )}
                  
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-sans font-semibold text-[var(--color-text-primary)] text-base">
                        {msg.role === 'user' ? 'You' : 'NeuroFlow AI'}
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)] font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.role === 'bot' && msg.metadata?.intent && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--color-bg-input)] border border-[var(--color-border-light)] text-[var(--color-text-muted)]">
                          {msg.metadata.intent}
                        </span>
                      )}
                    </div>
                    
                    <div className="font-sans text-base md:text-lg text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap">
                      {msg.role === 'bot' ? (
                        <TypewriterText 
                          text={msg.content} 
                          animate={idx === chatHistory.length - 1} 
                          onComplete={scrollToBottom} 
                        />
                      ) : msg.content}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex justify-center px-4 py-6 md:py-8 bg-[var(--color-bg-card)] border-y border-[var(--color-border-light)]">
              <div className="w-full max-w-4xl flex gap-4 md:gap-6">
                <div className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center shrink-0 shadow-sm">
                  <BrainCircuit size={18} className="text-white animate-pulse" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-sm font-mono text-[var(--color-brand-primary)]">
                    <div className="flex items-center gap-1">
                      <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 bg-current rounded-full" />
                      <motion.div animate={{ height: [4, 16, 4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 bg-current rounded-full" />
                      <motion.div animate={{ height: [4, 8, 4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 bg-current rounded-full" />
                    </div>
                    <span className="animate-pulse">{activeIntent || 'Processing neural pathways...'}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input Area */}
      <div 
        className="absolute bottom-0 left-0 right-0 pt-10 pb-6 px-4 z-20"
        style={{ background: 'linear-gradient(to top, var(--color-bg-primary) 70%, transparent)' }}
      >
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-3">
          
          {/* Suggested Questions */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 mb-2">
            <button 
              onClick={() => handleSend("Why is my stress high?")} 
              className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-full text-sm font-sans text-[var(--color-text-primary)] hover:border-[var(--color-brand-primary)] hover:text-[var(--color-brand-primary)] transition-all shadow-sm flex items-center gap-2"
            >
              <Activity size={14} /> Why is my stress high?
            </button>
            <button 
              onClick={() => handleSend("Analyze my brain fog")} 
              className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-full text-sm font-sans text-[var(--color-text-primary)] hover:border-[var(--color-brand-primary)] hover:text-[var(--color-brand-primary)] transition-all shadow-sm flex items-center gap-2"
            >
              <BrainCircuit size={14} /> Analyze my brain fog
            </button>
            <button 
              onClick={() => handleSend("Suggest a healthy diet")} 
              className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-full text-sm font-sans text-[var(--color-text-primary)] hover:border-[var(--color-brand-primary)] hover:text-[var(--color-brand-primary)] transition-all shadow-sm flex items-center gap-2"
            >
              <Sparkles size={14} /> Suggest a healthy diet
            </button>
          </div>

          {/* Input Box */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="relative flex items-end bg-[var(--color-bg-card)] border border-[var(--color-border-medium)] rounded-2xl shadow-lg overflow-hidden focus-within:border-[var(--color-brand-primary)] focus-within:ring-1 focus-within:ring-[var(--color-brand-primary)] transition-all"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
              placeholder="Ask anything about your health data..."
              disabled={loading}
              rows={1}
              className="flex-1 bg-transparent text-[var(--color-text-primary)] text-base md:text-lg pl-6 pr-16 py-4 md:py-5 font-sans focus:outline-none resize-none max-h-48 overflow-y-auto"
              style={{ minHeight: '60px' }}
            />
            <Button 
              type="submit" 
              disabled={!input.trim() || loading} 
              className="absolute right-3 bottom-3 rounded-xl w-10 h-10 p-0 flex items-center justify-center shadow-md transition-transform active:scale-95"
            >
              <ChevronRight size={20} />
            </Button>
          </form>
          <div className="text-center text-xs text-[var(--color-text-muted)] mt-1">
            NeuroFlow AI can make mistakes. Consider verifying important health information.
          </div>
        </div>
      </div>
    </div>
  );
};

