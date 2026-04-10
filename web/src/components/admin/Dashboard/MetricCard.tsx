import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  trend?: {
    value: number;
    isUp: boolean;
  };
  icon?: React.ElementType;
}

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, trend, icon: Icon }) => {
  return (
    <div className="glass-card hover:bg-[#1e293b]/50 group transition-all duration-500 hover:-translate-y-1 overflow-hidden relative animate-in fade-in zoom-in-95 duration-700">
      {/* Background decoration */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-600/5 blur-2xl group-hover:bg-blue-600/10 transition-all duration-500" />
      
      <div className="flex justify-between items-start mb-6">
        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-blue-600/10 transition-all">
          {Icon ? <Icon size={24} className="text-slate-400 group-hover:text-blue-500 transition-colors" /> : null}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-black uppercase px-2 py-1 rounded-full ${
            trend.isUp ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-500 bg-rose-500/10'
          }`}>
            {trend.isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {trend.value}%
          </div>
        )}
      </div>

      <div>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{label}</p>
        <p className="text-4xl font-black text-white tracking-tighter text-glow">{value}</p>
      </div>
    </div>
  );
};
