import React from 'react';
import { useStore } from '../../store/useStore';
import { cn } from './ScoreCard';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  showScores?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, showScores = true }) => {
  const { scores, predictionMade } = useStore();

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between w-full mb-6 md:mb-8 pb-4 md:pb-6 border-b border-[var(--color-border-light)] gap-4 md:gap-0">
      <div className="flex flex-col border-l-4 border-[var(--color-brand-primary)] pl-4">
        <h1 className="font-playfair text-2xl md:text-[28px] font-semibold text-[var(--color-text-primary)] leading-tight">
          {title}
        </h1>
        <p className="font-sans text-xs md:text-sm text-[var(--color-text-secondary)] mt-1">
          {subtitle}
        </p>
      </div>

      {showScores && predictionMade && (
        <div className="flex items-center gap-2 md:gap-3 overflow-x-auto pb-2 md:pb-0 custom-scrollbar hide-scrollbar w-full md:w-auto">
          <div className="flex flex-col items-start md:items-end shrink-0">
            <span className="text-[10px] md:text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] font-sans">
              Today
            </span>
            <span className="text-xs md:text-sm font-medium font-sans text-[var(--color-text-primary)] whitespace-nowrap">
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="h-8 w-px bg-[var(--color-border-light)] mx-1 md:mx-2 shrink-0" />
          <div className="flex gap-1.5 md:gap-2 shrink-0">
            {[
              { label: 'STR', val: scores.stress, color: 'text-[var(--color-score-warn)]' },
              { label: 'BFI', val: scores.bfi, color: 'text-[var(--color-score-good)]' },
              { label: 'ATT', val: scores.attention, color: 'text-[var(--color-score-good)]' },
              { label: 'MES', val: scores.mes, color: 'text-[var(--color-score-warn)]' },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-[var(--radius-sm)] px-2 py-1 shadow-sm">
                <span className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)] font-sans">
                  {s.label}
                </span>
                <span className={cn("font-mono text-xs font-medium", s.color)}>
                  {s.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface AlertBannerProps {
  message: string;
  level?: 'info' | 'warning' | 'danger' | 'success';
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ message, level = 'warning' }) => {
  const styles = {
    info: 'bg-[rgba(108,99,255,0.1)] border-[var(--color-brand-primary)] text-[var(--color-brand-primary)]',
    warning: 'bg-[rgba(245,158,11,0.1)] border-[var(--color-score-warn)] text-[var(--color-score-warn)]',
    danger: 'bg-[rgba(239,68,68,0.1)] border-[var(--color-score-danger)] text-[var(--color-score-danger)]',
    success: 'bg-[rgba(16,185,129,0.1)] border-[var(--color-score-good)] text-[var(--color-score-good)]',
  };

  return (
    <div className={cn("w-full px-4 py-3 rounded-[var(--radius-md)] border-l-4 font-sans text-sm font-medium mb-6", styles[level])}>
      {message}
    </div>
  );
};
