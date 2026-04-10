import React, { useState } from 'react';
import { Upload, FileArchive } from 'lucide-react';

interface StepDatasetProps {
  onNext: (data: any) => void;
  onBack: () => void;
  initialData: any;
}

export const StepDataset: React.FC<StepDatasetProps> = ({ onNext, onBack, initialData }) => {
  const [file, setFile] = useState<File | null>(initialData.dataset || null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 500 * 1024 * 1024) {
        setError('File size exceeds the 500MB limit');
        setFile(null);
      } else {
        setFile(selectedFile);
        setError('');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    // Progress simulation for frontend verification
    // Real integration happens in Phase 4
    for (let p = 0; p <= 100; p += 10) {
      await new Promise(r => setTimeout(r, 200));
      setProgress(p);
    }
    setIsUploading(false);
    onNext({ dataset: file });
  };

  return (
    <div className="space-y-8">
      <div 
        className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${
          file ? 'border-blue-600 bg-blue-600/5' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950'
        }`}
      >
        <input
          type="file"
          id="dataset-upload"
          className="hidden"
          accept=".zip"
          onChange={handleFileChange}
        />
        
        <div className="flex flex-col items-center">
          {file ? (
            <>
              <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6">
                <FileArchive className="w-8 h-8 text-blue-500" />
              </div>
              <p className="text-xl font-bold text-white mb-1">{file.name}</p>
              <p className="text-zinc-500 text-sm">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              <button 
                onClick={() => setFile(null)} 
                className="mt-4 text-xs text-zinc-500 hover:text-white underline transition-colors"
                disabled={isUploading}
              >
                Remove and select another
              </button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6">
                <Upload className="text-zinc-500" />
              </div>
              <p className="text-xl font-bold text-white mb-2">Upload Dataset ZIP</p>
              <p className="text-zinc-500 mb-6 max-w-md mx-auto text-sm leading-relaxed">
                The dataset must be a <code className="text-zinc-300">.zip</code> archive containing 
                <code className="text-zinc-300"> test/public/</code> and <code className="text-zinc-300"> test/private/</code>. 
                Optionally, include a <code className="text-zinc-300"> train/</code> folder to provide training data to participants.
              </p>
              <label 
                htmlFor="dataset-upload"
                className="px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 cursor-pointer transition-all active:scale-95 inline-block shadow-lg shadow-white/5"
              >
                Select ZIP Archive
              </label>
            </>
          )}
        </div>
      </div>
      {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight text-center mt-4">{error}</p>}

      {isUploading && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-zinc-400">Verifying and uploading dataset...</span>
            <span className="text-blue-500">{progress}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-between mt-12 pt-8 border-t border-zinc-800/50">
        <button
          onClick={onBack}
          disabled={isUploading}
          className="px-8 py-3 rounded-2xl font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-50"
        >
          Back
        </button>
        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="px-10 py-3 rounded-2xl font-bold bg-white text-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl shadow-white/5 disabled:opacity-50"
        >
          {isUploading ? 'Processing...' : 'Verify & Continue'}
        </button>
      </div>
    </div>
  );
};
