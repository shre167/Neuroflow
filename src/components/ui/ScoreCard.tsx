import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ScoreCardProps {
  title: string;
  value: string | number;
  delta?: number;
  status: 'good' | 'warning' | 'danger';
  icon?: React.ReactNode;
  className?: string;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ title, value, delta, status, icon, className }) => {
  const statusColors = {
    good: 'bg-[var(--color-score-good)] text-[var(--color-score-good)]',
    warning: 'bg-[var(--color-score-warn)] text-[var(--color-score-warn)]',
    danger: 'bg-[var(--color-score-danger)] text-[var(--color-score-danger)]',
  };

  const barColor = {
    good: 'bg-[var(--color-score-good)]',
    warning: 'bg-[var(--color-score-warn)]',
    danger: 'bg-[var(--color-score-danger)]',
  };

  const deltaColor = delta && delta > 0 ? 'text-[var(--color-score-good)]' : 'text-[var(--color-score-danger)]';
  const deltaIcon = delta && delta > 0 ? '▲' : '▼';

  return (
    <div className={cn(
      "relative flex flex-col bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] p-4 transition-all duration-200 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 overflow-hidden",
      className
    )}>
      <div className={cn("absolute top-0 left-0 right-0 h-1", barColor[status])} />
      
      <div className="flex items-center justify-between mb-2 mt-1">
        <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-text-muted)] font-sans font-medium">
          {title}
        </span>
        {icon && <span className="text-[var(--color-text-muted)]">{icon}</span>}
      </div>
      
      <div className={cn("font-mono text-4xl font-medium mb-3", statusColors[status].split(' ')[1])}>
        {value}
      </div>
      
      <div className="w-full h-1.5 bg-[var(--color-bg-input)] rounded-full mb-3 overflow-hidden">
        <div 
          className={cn("h-full rounded-full transition-all duration-500", barColor[status])} 
          style={{ width: `${typeof value === 'number' ? value : 50}%` }}
        />
      </div>
      
      {delta !== undefined && (
        <div className="flex items-center gap-1 text-xs font-sans">
          <span className={deltaColor}>{deltaIcon} {Math.abs(delta)}</span>
          <span className="text-[var(--color-text-muted)]">vs yesterday</span>
        </div>
      )}
    </div>
  );
};
