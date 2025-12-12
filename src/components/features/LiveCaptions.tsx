'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface LiveCaptionsProps {
  transcript: string;
  textSize: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const LiveCaptions = ({ transcript, textSize, className }: LiveCaptionsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [transcript]);

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-6xl',
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "h-64 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 transition-all",
        className
      )}
    >
      <p className={cn(
        "font-medium leading-relaxed text-slate-900 dark:text-slate-100 transition-all duration-300",
        sizeClasses[textSize]
      )}>
        {transcript || <span className="text-slate-400 italic">Listening...</span>}
      </p>
    </div>
  );
};
