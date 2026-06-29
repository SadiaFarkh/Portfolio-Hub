import React from 'react';

export default function Input({
  label,
  id,
  type = 'text',
  placeholder = '',
  value,
  onChange,
  error,
  required = false,
  className = '',
  ...props
}) {
  return (
    <div className={`space-y-1.5 w-full text-left ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-bold text-slate-700 dark:text-slate-300 select-none">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full px-4 py-2.5 text-xs rounded-xl border outline-none transition-all ${
          error 
            ? 'border-rose-500 bg-rose-50/20 dark:bg-rose-950/20 text-rose-900 dark:text-rose-100 focus:ring-1 focus:ring-rose-500' 
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-550 dark:focus:ring-indigo-400'
        }`}
        {...props}
      />
      {error && <p className="text-xs text-rose-500 font-semibold select-none">{error}</p>}
    </div>
  );
}
