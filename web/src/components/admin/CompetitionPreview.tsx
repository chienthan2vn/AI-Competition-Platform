import React from 'react';
import { Trophy, Users, Calendar, FileText } from 'lucide-react';

interface CompetitionPreviewProps {
  data: any;
}

export const CompetitionPreview: React.FC<CompetitionPreviewProps> = ({ data }) => {
  return (
    <div className="bg-slate-950 text-white min-h-[500px] rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl animate-in zoom-in-95 duration-500">
      {/* Banner Mockup */}
      <div className="h-48 bg-gradient-to-br from-blue-600/10 to-indigo-600/10 flex items-center justify-center border-b border-zinc-800 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.1),transparent)]" />
        <Trophy size={64} className="text-blue-500/30 relative z-10" />
      </div>
      
      <div className="p-10 max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-extrabold mb-4 tracking-tight">{data.title || 'Untitled Competition'}</h1>
            <div className="flex flex-wrap gap-6 text-zinc-500 text-xs font-bold uppercase tracking-widest">
              <span className="flex items-center gap-2"><Calendar size={14} className="text-blue-500" /> {data.start_date ? new Date(data.start_date).toLocaleDateString() : 'TBD'}</span>
              <span className="flex items-center gap-2"><Users size={14} className="text-blue-500" /> 0 participants</span>
            </div>
          </div>
          <button className="w-full md:w-auto bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-600/20 active:scale-95 transition-transform">
            Join Competition
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <section>
               <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                 <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                 Overview
               </h3>
               <p className="text-zinc-400 text-lg leading-relaxed">{data.short_description || 'No overview provided.'}</p>
            </section>
            
            <section>
               <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                 <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                 Guidelines & Rules
               </h3>
               <div className="bg-zinc-900/30 p-8 rounded-3xl border border-zinc-800/50 text-zinc-300 whitespace-pre-wrap leading-relaxed prose prose-invert max-w-none">
                 {data.description || 'Detailed rules and submission guidelines will appear here.'}
               </div>
            </section>
          </div>
          
          <div className="space-y-6">
            <div className="bg-zinc-900/40 border border-zinc-800/50 p-8 rounded-[2rem] sticky top-8">
               <h4 className="font-bold mb-6 flex items-center gap-2 text-xs uppercase tracking-widest text-zinc-500">
                 <FileText size={14} className="text-blue-500" /> 
                 Contest Info
               </h4>
               <ul className="space-y-5">
                 <li className="flex justify-between items-center text-sm border-b border-zinc-800/50 pb-4">
                    <span className="text-zinc-500">Daily Multi-Limit</span>
                    <span className="text-white font-mono font-bold bg-zinc-800 px-2 py-1 rounded text-xs">{data.config?.submission_limit || 5}</span>
                 </li>
                 <li className="flex justify-between items-center text-sm border-b border-zinc-800/50 pb-4">
                    <span className="text-zinc-500">Access Type</span>
                    <span className="capitalize text-blue-400 font-bold">{data.status || 'Draft'}</span>
                 </li>
                 <li className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500">Dataset</span>
                    <span className="text-zinc-300 italic">{data.dataset ? 'Verified' : 'Pending'}</span>
                 </li>
               </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
