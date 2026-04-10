import React, { useState } from 'react';
import { EyeOff, Globe, Lock, ShieldCheck, AlertTriangle, Eye } from 'lucide-react';
import { CompetitionPreview } from '../CompetitionPreview';

interface StepVisibilityProps {
  onNext: (data: any) => void;
  onBack: () => void;
  initialData: any;
}

export const StepVisibility: React.FC<StepVisibilityProps> = ({ onNext, onBack, initialData }) => {
  const [status, setStatus] = useState(initialData.status || 'draft');
  const [isPrivate, setIsPrivate] = useState(initialData.is_private || false);
  const [showPreview, setShowPreview] = useState(false);

  const visibilityOptions = [
    { 
      id: 'public', 
      title: 'Public Arena', 
      desc: 'Visible to everyone. Anyone registered on the platform can join and submit.', 
      icon: Globe, 
      color: 'text-blue-500',
      bg: 'bg-blue-600/10',
      private: false
    },
    { 
      id: 'private', 
      title: 'Invite Only', 
      desc: 'Restricted access. Users must be manually added by organizers to participate.', 
      icon: Lock, 
      color: 'text-amber-500',
      bg: 'bg-amber-600/10',
      private: true
    },
  ];

  const handlePublish = () => {
    // If user is here, they likely want to publish (status='active')
    onNext({ status: 'active', is_private: isPrivate });
  };

  if (showPreview) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Organizer Preview Mode</h3>
          <button 
            type="button"
            onClick={() => setShowPreview(false)}
            className="text-xs bg-zinc-800 hover:bg-zinc-700 px-6 py-2 rounded-xl text-white font-bold transition-all active:scale-95"
          >
            Back to Editor
          </button>
        </div>
        <CompetitionPreview data={{...initialData, status}} />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Visibility Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {visibilityOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setIsPrivate(opt.private)}
            className={`p-10 rounded-[2.5rem] border-2 text-left transition-all duration-300 relative overflow-hidden group ${
              isPrivate === opt.private
                ? 'border-blue-600 ring-8 ring-blue-600/5 bg-zinc-900/60' 
                : 'border-zinc-800 bg-zinc-950/50 hover:border-zinc-700'
            }`}
          >
            <div className={`${opt.bg} w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-8 transition-transform group-hover:scale-110 duration-500 shadow-xl`}>
              <opt.icon className={opt.color} size={28} />
            </div>
            <h4 className="text-2xl font-black text-white mb-3 tracking-tighter">{opt.title}</h4>
            <p className="text-zinc-500 text-sm leading-relaxed">{opt.desc}</p>
            
            {isPrivate === opt.private && (
              <div className="absolute top-10 right-10 text-blue-500 animate-in zoom-in spin-in-12 duration-500">
                <div className="bg-blue-600 p-1.5 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                  <ShieldCheck size={18} className="text-white" />
                </div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Final Review Summary */}
      <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-3xl p-8 space-y-6">
        <div className="flex justify-between items-center">
          <h4 className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
             <AlertTriangle size={14} className="text-amber-500" />
             Submission Readiness Report
          </h4>
          <button 
            type="button"
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors"
          >
            <Eye size={12} /> Live Preview
          </button>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
             <span className="text-zinc-600 text-[10px] font-bold uppercase block mb-1">Competition</span>
             <p className="text-white font-bold truncate">{initialData.title || 'Untitled'}</p>
          </div>
          <div>
             <span className="text-zinc-600 text-[10px] font-bold uppercase block mb-1">Slug</span>
             <p className="text-zinc-500 font-mono text-[10px]">{initialData.slug}</p>
          </div>
          <div>
             <span className="text-zinc-600 text-[10px] font-bold uppercase block mb-1">Dataset</span>
             <p className="text-white font-bold truncate text-sm">
                {initialData.dataset ? '✓ Uploaded' : '❌ Missing'}
             </p>
          </div>
          <div>
             <span className="text-zinc-600 text-[10px] font-bold uppercase block mb-1">Metric</span>
             <p className="text-white font-bold truncate text-sm">
                {initialData.metricFile ? '✓ Configured' : '❌ Missing'}
             </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-12 pt-8 border-t border-zinc-800/50">
        <button
          type="button"
          onClick={onBack}
          className="px-8 py-3 rounded-2xl font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 hover:bg-zinc-800 transition-all active:scale-95"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handlePublish}
          className="px-12 py-3 rounded-2xl font-bold bg-blue-600 text-white hover:bg-blue-500 transition-all active:scale-95 shadow-xl shadow-blue-500/20"
        >
          Confirm & Publish
        </button>
      </div>
    </div>
  );
};
