/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { LogData } from './pages/LogData';
import { BrainTest } from './pages/BrainTest';
import { AIExplainer } from './pages/AIExplainer';
import { WhatIfSimulator } from './pages/WhatIfSimulator';
import { PeerComparison } from './pages/PeerComparison';
import { StressHeatmap } from './pages/StressHeatmap';
import { MealScorer } from './pages/MealScorer';
import { BurnoutAlert } from './pages/BurnoutAlert';
import { AIChat } from './pages/AIChat';
import { UserProfile } from './pages/UserProfile';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { userProfile, theme } = useStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const renderContent = () => {
    if (!userProfile.profile_complete) {
      return <UserProfile setActiveTab={setActiveTab} />;
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'log': return <LogData setActiveTab={setActiveTab} />;
      case 'brain': return <BrainTest setActiveTab={setActiveTab} />;
      case 'explainer': return <AIExplainer setActiveTab={setActiveTab} />;
      case 'whatif': return <WhatIfSimulator setActiveTab={setActiveTab} />;
      case 'peer': return <PeerComparison setActiveTab={setActiveTab} />;
      case 'heatmap': return <StressHeatmap setActiveTab={setActiveTab} />;
      case 'meal': return <MealScorer setActiveTab={setActiveTab} />;
      case 'burnout': return <BurnoutAlert setActiveTab={setActiveTab} />;
      case 'chat': return <AIChat />;
      case 'profile': return <UserProfile setActiveTab={setActiveTab} />;
      default: return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}
