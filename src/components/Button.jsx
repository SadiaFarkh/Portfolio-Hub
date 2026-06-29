import React from 'react';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  onClick, 
  disabled = false, 
  className = '', 
  type = 'button',
  icon: Icon
}) {
  const baseStyle = 'inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none';
  
  const variants = {
    primary: 'bg-indigo-650 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100 dark:shadow-none hover:shadow-lg active:scale-95 transform',
    secondary: 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 active:scale-95 transform',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-100 dark:shadow-none hover:shadow-lg active:scale-95 transform',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-100 dark:shadow-none hover:shadow-lg active:scale-95 transform',
    glass: 'bg-white/20 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800/80 backdrop-blur-md hover:bg-white/30 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-100 active:scale-95 transform'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4.5 py-2.5 text-xs',
    lg: 'px-6 py-3 text-sm'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {Icon && <Icon className="mr-1.5 shrink-0" size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}
      {children}
    </button>
  );
}
