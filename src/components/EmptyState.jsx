import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  desc = 'Try adjusting your filters or search query to find what you are looking for.',
  icon: Icon = AlertCircle,
  children,
  className = ''
}) {
  return (
    <div className={`text-center py-12 px-6 glass-card rounded-2xl max-w-md mx-auto space-y-3 ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-sm">
        <Icon size={22} />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
      </div>
      {children && <div className="pt-2">{children}</div>}
    </div>
  );
}
