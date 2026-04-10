import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, FileText, CheckCircle, XCircle, Loader2, AlertCircle, Clock } from 'lucide-react';
import { submissionService } from '../../services/submissionService';
import { useSubmissionSocket } from '../../hooks/useSubmissionSocket';
import { useToastStore } from '../../store/toastStore';

interface SubmissionPanelProps {
  competitionId: string;
  isEnrolled: boolean;
}

export const SubmissionPanel: React.FC<SubmissionPanelProps> = ({ competitionId, isEnrolled }) => {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [file, setFile] = useState<File | null>(null);

  // Hook for live updates
  useSubmissionSocket();

  const { data: submissionsRes, isLoading } = useQuery({
    queryKey: ['mySubmissions', competitionId],
    queryFn: () => submissionService.getMySubmissions(competitionId),
  });

  const submitMutation = useMutation({
    mutationFn: (file: File) => submissionService.submit(competitionId, file),
    onSuccess: () => {
      addToast("Submission successful! Grading started.", "success");
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ['mySubmissions', competitionId] });
      queryClient.invalidateQueries({ queryKey: ['competition'] }); // Refresh count if any
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || "Failed to submit.", "error");
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (file) {
      submitMutation.mutate(file);
    }
  };

  const submissions = submissionsRes?.data || [];

  if (!isEnrolled) {
    return (
      <div className="py-24 text-center border-2 border-dashed border-zinc-900 rounded-[3rem] animate-in fade-in duration-500">
        <AlertCircle size={48} className="text-zinc-800 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-white mb-2 underline decoration-blue-500">Active Participation Required</h2>
        <p className="text-zinc-500 max-w-sm mx-auto">You must enroll in this challenge to start submitting your models and track performance.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* Upload Section */}
      <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-[3rem] relative overflow-hidden group">
        <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="relative z-10">
          <h3 className="text-xl font-bold text-white mb-6 tracking-tight">Post New Submission</h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <label className="flex-1 w-full h-32 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-600/50 hover:bg-zinc-900 transition-all group/label">
              <input type="file" className="hidden" accept=".zip" onChange={handleFileChange} />
              <Upload className="text-zinc-600 group-hover/label:text-blue-500 transition-colors mb-2" size={32} />
              <span className="text-zinc-400 font-bold text-sm">
                {file ? file.name : "Select your Model ZIP (max 100MB)"}
              </span>
            </label>
            <button 
              onClick={handleUpload}
              disabled={!file || submitMutation.isPending}
              className="w-full md:w-56 py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3"
            >
              {submitMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : "Transmit Model"}
            </button>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white tracking-tight">Submission History</h3>
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{submissions.length} Entries</span>
        </div>
        
        {isLoading ? (
          <div className="text-center py-20 bg-zinc-950 rounded-[3rem] border border-zinc-900">
            <Loader2 className="animate-spin text-blue-600 mx-auto" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-20 text-center bg-zinc-950 border border-zinc-900 border-dashed rounded-[3rem]">
            <Cloud size={48} className="text-zinc-900 mx-auto mb-6" />
            <p className="text-zinc-600 font-bold uppercase tracking-widest text-xs">Awaiting first verifiable model...</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {submissions.map((sub: any) => (
              <div key={sub.id} className="p-6 bg-zinc-950 border border-zinc-900 hover:border-blue-600/30 rounded-[2rem] flex items-center justify-between transition-all duration-300 group/item">
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getStatusColor(sub.status)} bg-opacity-10 shadow-inner group-hover/item:scale-110 transition-transform`}>
                    {getStatusIcon(sub.status)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-white font-bold">{sub.filename || 'model.zip'}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">
                        {new Date(sub.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-3">
                       <StatusBadge status={sub.status} />
                       {sub.current_score !== null && (
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Score:</span>
                            <span className="text-sm font-black text-white">{sub.current_score.toFixed(6)}</span>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <button className="p-3 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-xl transition-all">
                        <FileText size={20} />
                    </button>
                    <button className="p-3 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-xl transition-all">
                        <Activity size={20} />
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const configs: any = {
    queued: { label: 'In Queue', icon: Clock, color: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20' },
    running: { label: 'Grading', icon: Loader2, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    scoring: { label: 'Scoring', icon: Activity, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    completed: { label: 'Complete', icon: CheckCircle, color: 'text-green-500 bg-green-500/10 border-green-500/20' },
    failed: { label: 'Failed', icon: XCircle, color: 'text-red-500 bg-red-500/10 border-red-500/20' },
  };

  const config = configs[status] || configs.queued;
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase border tracking-widest ${config.color}`}>
      <Icon size={10} className={status === 'running' ? 'animate-spin' : ''} />
      {config.label}
    </div>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return 'text-green-500';
    case 'failed': return 'text-red-500';
    case 'running': return 'text-blue-500';
    default: return 'text-zinc-600';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed': return <CheckCircle size={24} />;
    case 'failed': return <XCircle size={24} />;
    case 'running': return <Loader2 size={24} className="animate-spin" />;
    default: return <Clock size={24} />;
  }
};

const Activity = ({ size, className }: { size: number, className?: string }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
);

const Cloud = ({ size, className }: { size: number, className?: string }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M17.5 19c2.5 0 4.5-2 4.5-4.5 0-2.3-1.7-4.1-3.9-4.4C17.6 6.1 14.1 3 10 3 6.6 3 3.8 5.2 3.1 8 1.3 8.8 0 10.5 0 12.5 0 15 2 17 4.5 17h.5" />
        <path d="M12 12v9" />
        <path d="m9 18 3 3 3-3" />
    </svg>
);
