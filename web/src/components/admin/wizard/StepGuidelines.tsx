import React, { useState } from 'react';

export const StepGuidelines: React.FC<{ onNext: (data: any) => void, onBack: () => void, initialData: any }> = ({ onNext, onBack, initialData }) => {
  const [description, setDescription] = useState(initialData.description || '');
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.length < 50) {
      setError('Description must be at least 50 characters to provide enough context for participants');
      return;
    }
    onNext({ description });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <label className="text-zinc-400 text-sm font-bold">Guidelines & Rules (Markdown)</label>
        <button
          type="button"
          onClick={() => setIsPreview(!isPreview)}
          className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1 rounded-lg text-zinc-300 transition-colors"
        >
          {isPreview ? 'Switch to Edit' : 'Preview Markdown'}
        </button>
      </div>

      <div className="relative min-h-[300px]">
        {isPreview ? (
          <div className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-6 text-zinc-300 overflow-auto h-[400px] whitespace-pre-wrap">
            {description || 'Nothing to preview...'}
          </div>
        ) : (
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError('');
            }}
            className={`w-full bg-zinc-950 border ${error ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-800 focus:border-blue-600'} rounded-2xl px-6 py-5 placeholder:text-zinc-700 focus:outline-none transition-colors font-mono text-sm h-[400px]`}
            placeholder="## Overview&#10;Describe your competition here...&#10;&#10;### Rules&#10;1. Rule one..."
          />
        )}
      </div>
      {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-2">{error}</p>}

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
          onClick={handleSubmit}
          className="px-10 py-3 rounded-2xl font-bold bg-white text-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl shadow-white/5"
        >
          Save & Continue
        </button>
      </div>
    </div>
  );
};
