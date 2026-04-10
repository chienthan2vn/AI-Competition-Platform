import React, { useState } from 'react';
import { Code2, Settings2, Info } from 'lucide-react';

interface StepEvaluationProps {
  onNext: (data: any) => void;
  onBack: () => void;
  initialData: any;
}

export const StepEvaluation: React.FC<StepEvaluationProps> = ({ onNext, onBack, initialData }) => {
  const [metricFile, setMetricFile] = useState<File | null>(initialData.metricFile || null);
  const [subLimit, setSubLimit] = useState(initialData.config?.submission_limit || 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ 
      metricFile, 
      config: { ...initialData.config, submission_limit: subLimit } 
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* Metric Script Upload */}
      <div className="space-y-4">
        <label className="text-zinc-400 text-sm font-bold flex items-center gap-2">
          <Code2 size={16} className="text-blue-500" />
          Evaluation Metric Script (.py)
        </label>
        
        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Code2 className="text-zinc-500" />
            </div>
            <div>
              <p className="text-white font-bold">{metricFile ? metricFile.name : 'No file selected'}</p>
              <p className="text-zinc-500 text-xs">Required: def score(...) or def evaluate(...)</p>
            </div>
          </div>
          <label className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-bold cursor-pointer transition-colors px-6 py-2">
            {metricFile ? 'Change Script' : 'Upload Script'}
            <input 
              type="file" 
              accept=".py" 
              className="hidden" 
              onChange={(e) => e.target.files && setMetricFile(e.target.files[0])}
            />
          </label>
        </div>
      </div>

      {/* Submission Limits */}
      <div className="space-y-4">
        <label className="text-zinc-400 text-sm font-bold flex items-center gap-2">
          <Settings2 size={16} className="text-blue-500" />
          Submission Settings
        </label>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-900/30 p-8 rounded-3xl border border-zinc-800/50">
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Daily Submission Limit</h4>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="1"
                max="50"
                value={subLimit}
                onChange={(e) => setSubLimit(parseInt(e.target.value))}
                className="flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="bg-blue-600/20 text-blue-500 min-w-10 text-center py-1 rounded-lg font-mono text-sm font-bold">
                {subLimit}
              </span>
            </div>
            <p className="text-zinc-500 text-[10px] flex items-center gap-1 uppercase tracking-tight font-bold">
              <Info size={10} /> Maximum attempts per user per 24h cycle
            </p>
          </div>
          
          <div className="flex items-center justify-center border-l border-zinc-800/50 pl-6 hidden md:flex">
            <p className="text-zinc-500 text-xs text-center leading-relaxed italic">
              Advanced scoring parameters and worker configurations will be available in the dashboard after contest publication.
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
          type="submit"
          disabled={!metricFile}
          className="px-10 py-3 rounded-2xl font-bold bg-white text-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl shadow-white/5 disabled:opacity-50"
        >
          Save & Continue
        </button>
      </div>
    </form>
  );
};
