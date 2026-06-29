import React from 'react';
import { AlertTriangle, Info, CheckCircle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  return (
    <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-white text-slate-900 dark:text-slate-100 border-l-4 shadow-lg rounded-r-xl transition-all duration-300 transform translate-y-0 animate-bounce ${
      type === 'error' 
        ? 'border-rose-500' 
        : type === 'info' 
        ? 'border-indigo-500' 
        : 'border-emerald-500'
    }`}>
      {type === 'error' ? (
        <AlertTriangle size={18} className="text-rose-500" />
      ) : type === 'info' ? (
        <Info size={18} className="text-indigo-500" />
      ) : (
        <CheckCircle size={18} className="text-emerald-500" />
      )}
      <span className="text-xs font-semibold">{message}</span>
      <button 
        onClick={onClose} 
        className="p-1 text-slate-400 dark:text-slate-550 hover:text-slate-600 dark:hover:text-slate-350 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}
