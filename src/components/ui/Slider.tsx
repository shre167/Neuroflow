import React from 'react';
import { cn } from './ScoreCard';

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  statusText?: string;
  statusColor?: 'good' | 'warning' | 'danger';
}

export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  statusText,
  statusColor = 'good',
  className,
  ...props
}) => {
  const percentage = ((value - min) / (max - min)) * 100;
  
  const colors = {
    good: 'text-[var(--color-score-good)]',
    warning: 'text-[var(--color-score-warn)]',
    danger: 'text-[var(--color-score-danger)]',
  };

  return (
    <div className={cn("flex flex-col gap-2 w-full", className)}>
      <div className="flex justify-between items-center">
        <label className="text-sm font-sans font-medium text-[var(--color-text-primary)]">
          {label}
        </label>
        <span className="font-mono text-sm font-medium text-[var(--color-brand-primary)]">
          {value}
        </span>
      </div>
      
      <div className="relative h-6 flex items-center group">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full h-full opacity-0 cursor-pointer z-10"
          {...props}
        />
        <div className="w-full h-1 bg-[var(--color-border-light)] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[var(--color-brand-primary)] transition-all duration-150"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div 
          className="absolute h-4 w-4 bg-[var(--color-bg-card)] border-2 border-[var(--color-brand-primary)] rounded-full shadow-md transition-all duration-150 group-hover:scale-110 pointer-events-none"
          style={{ left: `calc(${percentage}% - 8px)` }}
        />
      </div>
      
      {statusText && (
        <div className={cn("text-xs font-sans mt-1", colors[statusColor])}>
          {statusText}
        </div>
      )}
    </div>
  );
};
