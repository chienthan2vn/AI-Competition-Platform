import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ShieldAlert, 
  Trash2, 
  RefreshCcw, 
  Download, 
  Users, 
  DownloadCloud,
  FileSpreadsheet,
  FileText,
  BadgeAlert,
  Search,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { competitionService } from '../../services/competitionService';
import { useToastStore } from '../../store/toastStore';

interface ModerationProps {
  competitionId: string;
}

export const CompetitionModeration: React.FC<ModerationProps> = ({ competitionId }) => {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();
  const [activeSubTab, setActiveSubTab] = useState<'submissions' | 'members' | 'export'>('submissions');
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Fetch Data
  const { data: membersRes, isLoading: membersLoading } = useQuery({
    queryKey: ['competitionMembers', competitionId],
    queryFn: () => competitionService.listMembers(competitionId),
  });

  const { data: submissionsRes, isLoading: submissionsLoading } = useQuery({
    queryKey: ['competitionSubmissions', competitionId],
    queryFn: () => competitionService.listSubmissions(competitionId),
  });

  // 2. Mutations
  const removeMemberMutation = useMutation({
    mutationFn: (userId: string) => competitionService.removeMember(competitionId, userId),
    onSuccess: () => {
      addToast("Member removed successfully", "success");
      queryClient.invalidateQueries({ queryKey: ['competitionMembers', competitionId] });
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || "Failed to remove member", "error");
    }
  });

  const updateModerationMutation = useMutation({
    mutationFn: ({ subId, status, note }: { subId: string, status: string, note?: string }) => 
      competitionService.updateModeration(subId, status, note),
    onSuccess: () => {
      addToast("Submission status updated", "success");
      queryClient.invalidateQueries({ queryKey: ['competitionSubmissions', competitionId] });
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || "Failed to update status", "error");
    }
  });

  const regradeMutation = useMutation({
    mutationFn: (subId: string) => competitionService.regradeSubmission(subId),
    onSuccess: () => {
      addToast("Submission reset for regrading", "success");
      queryClient.invalidateQueries({ queryKey: ['competitionSubmissions', competitionId] });
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || "Failed to regrade", "error");
    }
  });

  const deleteSubMutation = useMutation({
    mutationFn: (subId: string) => competitionService.deleteSubmission(subId),
    onSuccess: () => {
      addToast("Submission deleted permanently", "success");
      queryClient.invalidateQueries({ queryKey: ['competitionSubmissions', competitionId] });
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || "Failed to delete", "error");
    }
  });

  const handleDownload = (subId: string) => {
    competitionService.downloadSubmission(subId).then(blob => {
        const url = window.URL.createObjectURL(new Blob([blob as any]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `submission_${subId}.zip`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        addToast("Download started", "success");
    }).catch(err => {
        addToast("Failed to download file", "error");
    });
  };

  const exportResults = (format: string) => {
    competitionService.exportResults(competitionId, format).then(blob => {
        const url = window.URL.createObjectURL(new Blob([blob as any]));
        const link = document.createElement('a');
        link.href = url;
        const extension = format === 'xlsx' ? 'xlsx' : 'csv';
        link.setAttribute('download', `results_${competitionId}.${extension}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        addToast(`Results exported as ${format.toUpperCase()}`, "success");
    }).catch(err => {
        addToast("Failed to export results", "error");
    });
  };

  const filteredSubmissions = submissionsRes?.data?.filter((sub: any) => 
    sub.user_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.id.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (membersLoading || submissionsLoading) return <div className="p-12 text-center text-zinc-500">Loading moderation data...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-8">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tighter">Organizer Control Center</h2>
          <p className="text-zinc-500 text-sm mt-1">Direct administrative oversight and data management.</p>
        </div>
        
        <div className="flex gap-2 p-1 bg-zinc-900 rounded-2xl border border-zinc-800">
          {['submissions', 'members', 'export'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab as any)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeSubTab === tab 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'text-zinc-500 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeSubTab === 'submissions' && (
        <div className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              placeholder="Filter by Submission ID or User..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-zinc-700 focus:border-blue-600 outline-none transition-all"
            />
          </div>

          <div className="overflow-hidden rounded-3xl border border-zinc-900 bg-zinc-950">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-900/50">
                  <th className="p-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Entry</th>
                  <th className="p-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Score</th>
                  <th className="p-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                  <th className="p-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {filteredSubmissions?.map((sub: any) => (
                  <tr key={sub.id} className="group hover:bg-zinc-900/30 transition-colors">
                    <td className="p-6">
                      <div className="font-bold text-white text-sm mb-1">{sub.id.split('-')[0]}...</div>
                      <div className="text-[10px] text-zinc-600 font-medium">User: {sub.user_id.split('-')[0]}...</div>
                    </td>
                    <td className="p-6">
                      <span className="text-lg font-black text-blue-500">{sub.current_score?.toFixed(4) || "0.0000"}</span>
                    </td>
                    <td className="p-6">
                      <div className="flex flex-wrap gap-2">
                         <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter ${
                            sub.status === 'completed' ? 'bg-green-500/10 text-green-500' : 
                            sub.status === 'failed' ? 'bg-red-500/10 text-red-500' :
                            'bg-orange-500/10 text-orange-500'
                         }`}>
                           {sub.status}
                         </span>
                         <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter ${
                            sub.moderation_status === 'ACTIVE' ? 'bg-blue-500/10 text-blue-500' : 
                            sub.moderation_status === 'FLAGGED' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'
                         }`}>
                           {sub.moderation_status}
                         </span>
                      </div>
                    </td>
                    <td className="p-6 border-zinc-900">
                       <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleDownload(sub.id)}
                            className="p-2 text-zinc-500 hover:text-white transition-colors" title="Download ZIP">
                            <Download size={16} />
                          </button>
                          
                          {sub.moderation_status === 'ACTIVE' ? (
                            <button 
                              onClick={() => updateModerationMutation.mutate({ subId: sub.id, status: 'FLAGGED' })}
                              className="p-2 text-zinc-500 hover:text-yellow-500 transition-colors" title="Flag Submission">
                              <BadgeAlert size={16} />
                            </button>
                          ) : (
                            <button 
                              onClick={() => updateModerationMutation.mutate({ subId: sub.id, status: 'ACTIVE' })}
                              className="p-2 text-yellow-500 hover:text-green-500 transition-colors" title="Activate/Unflag">
                              <CheckCircle2 size={16} />
                            </button>
                          )}

                          <button 
                            onClick={() => regradeMutation.mutate(sub.id)}
                            className="p-2 text-zinc-500 hover:text-blue-500 transition-colors" title="Regrade">
                            <RefreshCcw size={16} />
                          </button>

                          <button 
                            onClick={() => { if(window.confirm("Permanently delete this submission?")) deleteSubMutation.mutate(sub.id) }}
                            className="p-2 text-zinc-500 hover:text-red-500 transition-colors" title="Delete">
                            <Trash2 size={16} />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredSubmissions?.length === 0 && (
              <div className="py-20 text-center text-zinc-600 italic">No submissions found matching your search.</div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'members' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {membersRes?.data?.map((member: any) => (
               <div key={member.id} className="p-6 bg-zinc-950 border border-zinc-900 rounded-3xl flex items-center justify-between group hover:border-zinc-700 transition-all">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center font-bold text-zinc-600 border border-zinc-800">
                      {member.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-black text-white">{member.full_name || member.username}</div>
                      <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">{member.role}</div>
                    </div>
                 </div>
                 
                 <button 
                   onClick={() => { if(window.confirm("Remove this user from the competition?")) removeMemberMutation.mutate(member.id) }}
                   disabled={removeMemberMutation.isPending}
                   className="p-3 text-zinc-800 hover:text-red-500 transition-colors"
                   title="Remove Member"
                 >
                   <Trash2 size={18} />
                 </button>
               </div>
             ))}
             {(membersRes?.data?.length || 0) === 0 && (
               <div className="col-span-full py-20 text-center text-zinc-600 italic">No participants enrolled yet.</div>
             )}
          </div>
        </div>
      )}

      {activeSubTab === 'export' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-10 bg-zinc-950 border border-zinc-900 rounded-[2.5rem] hover:border-blue-600/30 transition-all group">
            <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(34,197,94,0.1)]">
              <FileSpreadsheet size={32} className="text-green-500" />
            </div>
            <h4 className="text-2xl font-black text-white mb-2 tracking-tighter">Detailed CSV Export</h4>
            <p className="text-zinc-500 text-sm mb-10 leading-relaxed">Download a comma-separated list of all participants, their best scores, and moderation states for offline analysis.</p>
            <button 
              onClick={() => exportResults('csv')}
              className="w-full py-4 bg-zinc-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-zinc-800 hover:bg-zinc-800 transition-all flex items-center justify-center gap-3"
            >
              <DownloadCloud size={18} /> Generate CSV Report
            </button>
          </div>

          <div className="p-10 bg-zinc-950 border border-zinc-900 rounded-[2.5rem] hover:border-blue-600/30 transition-all group">
            <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(59,130,246,0.1)]">
              <FileText size={32} className="text-blue-500" />
            </div>
            <h4 className="text-2xl font-black text-white mb-2 tracking-tighter">Excel Workbook</h4>
            <p className="text-zinc-500 text-sm mb-10 leading-relaxed">A professional XLSX file formatted for reporting and stakeholder presentation, including all ranking metadata.</p>
            <button 
              onClick={() => exportResults('xlsx')}
              className="w-full py-4 bg-zinc-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-zinc-800 hover:bg-zinc-800 transition-all flex items-center justify-center gap-3"
            >
              <DownloadCloud size={18} /> Generate XLSX Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
