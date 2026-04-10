import React from 'react';
import { Trophy, Calendar, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ContestCardProps {
  competition: any;
}

export const ContestCard: React.FC<ContestCardProps> = ({ competition: comp }) => {
  return (
    <Link 
      to={`/competitions/${comp.slug}`}
      className="group block bg-zinc-950 border border-zinc-900 hover:border-blue-600/30 rounded-[2.5rem] p-8 transition-all duration-500 hover:-translate-y-2"
    >
      <div className="aspect-[16/9] bg-zinc-900 rounded-[1.5rem] mb-8 relative overflow-hidden">
        {comp.banner_image ? (
          <img src={comp.banner_image} alt={comp.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-20">
            <Trophy size={40} className="text-white" />
          </div>
        )}
        <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest text-white">
          {comp.status}
        </div>
        {comp.category && (
          <div className="absolute bottom-4 left-4 px-3 py-1 bg-blue-600/20 backdrop-blur-md rounded-full border border-blue-500/20 text-[10px] font-black uppercase tracking-widest text-blue-400">
            {comp.category}
          </div>
        )}
      </div>

      <div className="flex justify-between items-start mb-4">
        <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">{comp.title}</h3>
      </div>
      
      <p className="text-zinc-500 text-sm leading-relaxed mb-6 line-clamp-2 min-h-[3rem]">
        {comp.short_description || comp.description || "Join this exciting AI competition and climb the leaderboard."}
      </p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-zinc-900/50 rounded-2xl p-3 border border-zinc-900">
           <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider block mb-1">Prize</span>
           <span className="text-xs text-zinc-300 font-bold">{comp.prize_type || "Points"}</span>
        </div>
        <div className="bg-zinc-900/50 rounded-2xl p-3 border border-zinc-900">
           <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider block mb-1">Difficulty</span>
           <span className="text-xs text-zinc-300 font-bold">{comp.difficulty || "Beginner"}</span>
        </div>
        <div className="bg-zinc-900/50 rounded-2xl p-3 border border-zinc-900">
           <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider block mb-1">Users</span>
           <span className="text-xs text-zinc-300 font-bold">{comp.participant_count || 0}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-zinc-900">
        <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold uppercase tracking-widest">
          <Calendar size={14} className="text-blue-500" />
          {new Date(comp.end_date || Date.now()).toLocaleDateString()}
        </div>
        <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
          <ChevronRight size={18} className="text-zinc-500 group-hover:text-white" />
        </div>
      </div>
    </Link>
  );
};
