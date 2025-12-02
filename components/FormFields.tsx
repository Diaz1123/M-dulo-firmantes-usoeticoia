import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
}

export const Input: React.FC<InputProps> = ({ label, required, error, hint, icon: Icon, className, ...props }) => {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-rose-400">*</span>}
      </label>
      <div className="relative group">
        {Icon && (
          <Icon size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-cyan-500'}`} />
        )}
        <input
          className={`w-full px-4 ${Icon ? 'pl-11' : ''} py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 placeholder-slate-400 transition-all duration-200 outline-none ${
            error 
              ? 'border-rose-200 bg-rose-50 focus:border-rose-400' 
              : 'border-transparent hover:bg-slate-100 focus:border-cyan-400 focus:bg-white focus:shadow-lg focus:shadow-cyan-100/20'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-rose-500 text-xs font-medium animate-pulse">{error}</p>}
      {hint && !error && <p className="text-slate-400 text-xs">{hint}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: string[];
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({ label, required, error, options, placeholder, ...props }) => {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-rose-400">*</span>}
      </label>
      <div className="relative">
        <select
          className={`w-full px-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-900 transition-all duration-200 outline-none appearance-none cursor-pointer ${
            error 
              ? 'border-rose-200 bg-rose-50' 
              : 'border-transparent hover:bg-slate-100 focus:border-cyan-400 focus:bg-white focus:shadow-lg focus:shadow-cyan-100/20'
          }`}
          {...props}
        >
          <option value="">{placeholder || 'Seleccionar...'}</option>
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      {error && <p className="text-rose-500 text-xs font-medium">{error}</p>}
    </div>
  );
};