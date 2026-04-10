import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaderboardService } from '../../services/leaderboardService';
import { Trophy, TrendingUp, TrendingDown, Minus, Hash, User, Activity, Clock } from 'lucide-react';

interface LeaderboardTableProps {
    competitionId: string;
    type: 'public' | 'private';
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ competitionId, type: initialType }) => {
    const [rankingMode, setRankingMode] = React.useState<'best' | 'latest'>('best');
    const [scoreType, setScoreType] = React.useState<'public' | 'private'>(initialType);

    const { data: lbRes, isLoading, error } = useQuery({
        queryKey: ['leaderboard', competitionId, scoreType, rankingMode],
        queryFn: () => scoreType === 'public' 
            ? leaderboardService.getPublicLeaderboard(competitionId)
            : leaderboardService.getPrivateLeaderboard(competitionId),
        refetchInterval: scoreType === 'public' ? 60000 : false,
    });

    if (isLoading) {
        return (
            <div className="py-20 flex flex-col items-center justify-center">
                <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-zinc-500 text-xs font-black uppercase tracking-widest">Calculating Standings...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-20 text-center">
                <p className="text-zinc-500 text-sm">Leaderboard is currently unavailable.</p>
                {type === 'private' && (
                    <p className="text-zinc-600 text-xs mt-2 font-bold uppercase tracking-widest">Revealed after contest ends</p>
                )}
            </div>
        );
    }

    const leaderboard = lbRes?.data?.items || [];

    if (leaderboard.length === 0) {
        return (
            <div className="py-20 text-center">
                <Trophy size={48} className="text-zinc-900 mx-auto mb-6 opacity-20" />
                <p className="text-zinc-500 text-lg font-bold">The arena is empty</p>
                <p className="text-zinc-600 text-sm mt-2">Submit your first model to claim the top spot.</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
                <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-900">
                    <button 
                        onClick={() => setScoreType('public')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            scoreType === 'public' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        Public
                    </button>
                    <button 
                        onClick={() => setScoreType('private')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            scoreType === 'private' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        Private
                    </button>
                </div>

                <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-900">
                    <button 
                        onClick={() => setRankingMode('best')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            rankingMode === 'best' ? 'bg-white text-black' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        Best Score
                    </button>
                    <button 
                        onClick={() => setRankingMode('latest')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            rankingMode === 'latest' ? 'bg-white text-black' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        Latest Entry
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-3">
                    <thead>
                        <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
                            <th className="px-6 py-4"><div className="flex items-center gap-2"><Hash size={12} /> Rank</div></th>
                            <th className="px-6 py-4"><div className="flex items-center gap-2"><User size={12} /> Participant</div></th>
                            <th className="px-6 py-4"><div className="flex items-center gap-2"><Activity size={12} /> Score</div></th>
                            <th className="px-6 py-4"><div className="flex items-center gap-2"><Clock size={12} /> Submissions</div></th>
                            <th className="px-6 py-4 text-right">Trend</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboard.map((item: any) => (
                            <tr key={item.id} className="group transition-all duration-300">
                                <td className="px-6 py-5 bg-zinc-950 border-y border-l border-zinc-900 rounded-l-[1.5rem] relative overflow-hidden">
                                     {item.rank <= 3 && (
                                         <div className={`absolute inset-y-0 left-0 w-1 ${
                                             item.rank === 1 ? 'bg-yellow-500' : item.rank === 2 ? 'bg-zinc-400' : 'bg-orange-600'
                                         }`} />
                                     )}
                                     <div className="flex items-center gap-3">
                                         <span className={`text-lg font-black ${
                                             item.rank === 1 ? 'text-yellow-500' : item.rank === 2 ? 'text-zinc-300' : item.rank === 3 ? 'text-orange-600' : 'text-zinc-500'
                                         }`}>
                                             #{item.rank}
                                         </span>
                                     </div>
                                </td>
                                <td className="px-6 py-5 bg-zinc-950 border-y border-zinc-900">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-[10px] font-black text-zinc-500">
                                             {(item.username || 'User').substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className="text-sm font-bold text-white group-hover:text-blue-500 transition-colors">
                                            {item.username || `Participant ${item.user_id.substring(0, 4)}`}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 bg-zinc-950 border-y border-zinc-900">
                                    <span className="text-base font-black text-white tabular-nums tracking-tight">
                                        {item.score.toFixed(4)}
                                    </span>
                                </td>
                                <td className="px-6 py-5 bg-zinc-950 border-y border-zinc-900">
                                    <span className="px-3 py-1 bg-zinc-900 rounded-full text-[10px] font-black text-zinc-500 border border-zinc-800">
                                        {item.submission_count} ENTRIES
                                    </span>
                                </td>
                                <td className="px-6 py-5 bg-zinc-950 border-y border-r border-zinc-900 rounded-r-[1.5rem] text-right">
                                    <div className="inline-flex items-center gap-1">
                                        {item.rank_change > 0 ? (
                                            <div className="flex items-center gap-1 text-green-500 font-black text-[10px]">
                                                <TrendingUp size={14} /> +{item.rank_change}
                                            </div>
                                        ) : item.rank_change < 0 ? (
                                            <div className="flex items-center gap-1 text-red-500 font-black text-[10px]">
                                                <TrendingDown size={14} /> {item.rank_change}
                                            </div>
                                        ) : (
                                            <Minus size={14} className="text-zinc-700" />
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="mt-12 p-8 bg-zinc-950 border border-zinc-900 rounded-3xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-600/10 rounded-2xl">
                        <Trophy size={20} className="text-blue-500" />
                    </div>
                    <div>
                        <h4 className="text-white font-bold text-sm">Leaderboard Caching</h4>
                        <p className="text-zinc-500 text-xs">Standings are pre-calculated to ensure maximum performance.</p>
                    </div>
                </div>
                <button 
                  onClick={() => console.log('load more')}
                  className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                >
                    View All Results
                </button>
            </div>
        </div>
    );
};
