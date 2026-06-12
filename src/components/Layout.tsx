import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { cn } from './ui/ScoreCard';
import { 
  LayoutDashboard, 
  Activity, 
  Brain, 
  Lightbulb, 
  SlidersHorizontal, 
  Users, 
  Map, 
  Utensils, 
  AlertTriangle, 
  MessageSquare,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { userProfile, theme, setTheme } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'log', label: 'Log Data', icon: <Activity size={18} /> },
    { id: 'brain', label: 'Brain Test', icon: <Brain size={18} /> },
    { id: 'explainer', label: 'AI Explainer', icon: <Lightbulb size={18} /> },
    { id: 'whatif', label: 'What-If Simulator', icon: <SlidersHorizontal size={18} /> },
    { id: 'peer', label: 'Peer Comparison', icon: <Users size={18} /> },
    { id: 'heatmap', label: 'Stress Heatmap', icon: <Map size={18} /> },
    { id: 'meal', label: 'Meal Scorer', icon: <Utensils size={18} /> },
    { id: 'burnout', label: 'Burnout Alert', icon: <AlertTriangle size={18} /> },
    { id: 'chat', label: 'AI Chat', icon: <MessageSquare size={18} /> },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-bg-main)] overflow-hidden font-sans">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-[280px] bg-[var(--color-bg-sidebar)] text-[var(--color-text-on-dark)] flex flex-col h-full flex-shrink-0 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-4 md:p-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center font-mono font-bold text-white text-lg shadow-[var(--shadow-brand)]">
              NF
            </div>
            <div className="font-sans font-medium text-lg text-[var(--color-text-on-dark)]">
              NeuroFlow
            </div>
          </div>
          <button 
            className="lg:hidden text-[var(--color-text-on-dark)] opacity-70 hover:opacity-100"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        {userProfile.profile_complete && (
          <div className="px-4 md:px-6 pb-4">
            <div className="flex items-center gap-3 bg-[rgba(255,255,255,0.05)] p-3 rounded-[var(--radius-md)] border border-[rgba(255,255,255,0.08)]">
              <div className="w-8 h-8 rounded-full bg-[var(--color-brand-secondary)] flex items-center justify-center font-sans font-bold text-white text-sm">
                {userProfile.name ? userProfile.name[0].toUpperCase() : 'U'}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{userProfile.name || 'User'}</span>
                <span className="text-[11px] text-[var(--color-text-muted)]">{userProfile.occupation} • {userProfile.city}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-2 px-2 md:px-3 space-y-1 custom-scrollbar">
          {userProfile.profile_complete ? navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[13px] font-sans transition-all duration-200",
                activeTab === item.id 
                  ? "bg-[rgba(108,99,255,0.15)] text-white border-l-[3px] border-[var(--color-brand-primary)]" 
                  : "text-[var(--color-text-on-dark)] opacity-70 hover:opacity-100 hover:bg-[rgba(255,255,255,0.05)] border-l-[3px] border-transparent"
              )}
            >
              <span className={cn("transition-colors", activeTab === item.id ? "text-[var(--color-brand-primary)]" : "")}>
                {item.icon}
              </span>
              {item.label}
            </button>
          )) : (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-50 p-4">
              <span className="font-sans text-sm text-[var(--color-text-on-dark)]">Complete your profile to unlock NeuroFlow.</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[rgba(255,255,255,0.08)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--color-text-muted)] font-sans">
            v2.0 · ICMR 2020
          </span>
          <button 
            onClick={toggleTheme}
            className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-[var(--color-bg-main)] border-b border-[var(--color-border-light)] z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center font-mono font-bold text-white text-sm shadow-[var(--shadow-brand)]">
              NF
            </div>
            <span className="font-sans font-medium text-[var(--color-text-primary)]">NeuroFlow</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-input)] rounded-md transition-colors"
          >
            <Menu size={24} />
          </button>
        </div>

        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[rgba(108,99,255,0.03)] to-transparent pointer-events-none hidden lg:block" />
        <main className="flex-1 overflow-hidden relative z-10 flex flex-col">
          <div className={cn(
            "w-full flex-1 flex flex-col min-h-0",
            activeTab === 'chat' ? "overflow-hidden p-0" : "overflow-y-auto custom-scrollbar p-4 md:p-6 lg:p-8"
          )}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
