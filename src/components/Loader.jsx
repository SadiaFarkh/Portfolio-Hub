import React from 'react';

export default function Loader({
  type = 'spinner', // 'spinner', 'card-skeleton'
  fullPage = false,
  className = ''
}) {
  const containerClass = fullPage 
    ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50/80 dark:bg-[#030712]/80 backdrop-blur-md' 
    : 'flex items-center justify-center p-8';

  if (type === 'spinner') {
    return (
      <div className={`${containerClass} ${className}`}>
        <div className="relative flex items-center justify-center w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          <div className="absolute w-8 h-8 rounded-full border-4 border-indigo-400/20" />
        </div>
      </div>
    );
  }

  if (type === 'card-skeleton') {
    return (
      <div className={`glass-card rounded-2xl p-6 space-y-4 animate-pulse ${className}`}>
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-full" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-5/6" />
        </div>
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/2 pt-2" />
      </div>
    );
  }

  return null;
}
