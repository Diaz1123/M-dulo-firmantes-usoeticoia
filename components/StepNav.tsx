import React from 'react';
import { User, Briefcase, MessageSquare, ShieldCheck, Check, LucideIcon } from 'lucide-react';

interface StepNavProps {
  current: number;
  total: number;
}

interface Step {
  icon: LucideIcon;
  label: string;
}

const steps: Step[] = [
  { icon: User, label: 'Identidad' },
  { icon: Briefcase, label: 'Afiliación' },
  { icon: MessageSquare, label: 'Declaración' },
  { icon: ShieldCheck, label: 'Firmar' }
];

export const StepNav: React.FC<StepNavProps> = ({ current, total }) => {
  return (
    <div className="flex items-center justify-center gap-2 mb-12 w-full max-w-lg mx-auto">
      {steps.map((step, idx) => {
        const Icon = step.icon;
        const isActive = idx === current;
        const isDone = idx < current;
        
        return (
          <div key={idx} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                isActive ? 'border-cyan-400 bg-white shadow-lg shadow-cyan-200/50 scale-110' :
                isDone ? 'border-emerald-500 bg-emerald-500' : 'border-slate-200 bg-slate-50'
              }`}>
                {isDone ? (
                  <Check size={18} className="text-white" strokeWidth={3} />
                ) : (
                  <Icon size={18} className={isActive ? 'text-cyan-500' : 'text-slate-400'} />
                )}
              </div>
              <span className={`text-[10px] uppercase tracking-wider mt-2 font-semibold transition-colors absolute -bottom-6 w-24 text-center ${
                isActive ? 'text-slate-900' : 'text-slate-400'
              }`}>
                {step.label}
              </span>
            </div>
            {idx < total - 1 && (
              <div className="flex-1 h-0.5 mx-2 bg-slate-100 relative top-[-10px] -z-0">
                <div 
                  className="absolute inset-0 bg-emerald-500 transition-all duration-700"
                  style={{ width: isDone ? '100%' : '0%' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};