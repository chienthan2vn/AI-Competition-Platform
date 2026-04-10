import React, { useState } from 'react';
import { Trophy, Activity, LayoutDashboard, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { userService } from '../services/userService';
import { ContestGrid } from '../components/Discovery/ContestGrid';

export const ParticipantDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'competitions' | 'stats'>('overview');

  const { data: statsRes, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => userService.getStats(),
  });

  const { data: myCompsRes, isLoading: compsLoading } = useQuery({
    queryKey: ['myCompetitions'],
    queryFn: () => userService.getMyCompetitions(),
  });

  const stats = statsRes?.data || { competition_count: 0, submission_count: 0, total_points: 0, average_rank: null };
  const myCompetitions = myCompsRes?.data || [];

  return (
    <div className="min-h-screen bg-black flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-zinc-900 flex flex-col p-8 bg-zinc-950/50 backdrop-blur-xl">
        <div className="mb-12">
           <span className="text-blue-500 font-black tracking-[0.3em] text-[10px] uppercase block mb-4">Participant Portal</span>
           <h1 className="text-3xl font-black text-white tracking-tighter">Dashboard</h1>
        </div>

        <nav className="space-y-2 flex-1">
           {[
             { id: 'overview', label: 'Overview', icon: LayoutDashboard },
             { id: 'competitions', label: 'My Competitions', icon: Trophy, count: myCompetitions.length },
             { id: 'stats', label: 'Global Stats', icon: Activity },
           ].map((item) => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id as any)}
               className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                 activeTab === item.id 
                 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                 : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
               }`}
             >
               <div className="flex items-center gap-4">
                 <item.icon size={20} />
                 <span className="font-bold text-sm tracking-tight">{item.label}</span>
               </div>
               {item.count !== undefined && item.count > 0 && (
                 <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                   activeTab === item.id ? 'bg-white/20' : 'bg-zinc-900'
                 }`}>
                   {item.count}
                 </span>
               )}
             </button>
           ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-zinc-900">
           <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest block mb-4">Quick Stats</span>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500">Global Rank</span>
                    <span className="text-white font-bold">#---</span>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500">Points Earned</span>
                    <span className="text-white font-bold">{stats.total_points}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-12 bg-black relative">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && (
             <div className="space-y-12">
                <header>
                   <h2 className="text-4xl font-black text-white tracking-tighter mb-4">Welcome back</h2>
                   <p className="text-zinc-500 text-lg">You have {myCompetitions.length} active engagements today.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <StatCard label="Competitions" value={stats.competition_count} icon={Trophy} />
                   <StatCard label="Submissions" value={stats.submission_count} icon={Activity} />
                   <StatCard label="Points" value={stats.total_points} icon={LayoutDashboard} color="blue" />
                </div>

                <section>
                   <div className="flex justify-between items-end mb-8">
                      <h3 className="text-xl font-bold text-white tracking-tight">Recently Enrolled</h3>
                      <button 
                        onClick={() => setActiveTab('competitions')}
                        className="text-xs font-black text-blue-500 uppercase tracking-widest hover:text-white transition-colors"
                      >
                        View All
                      </button>
                   </div>
                   <ContestGrid competitions={myCompetitions.slice(0, 3)} loading={compsLoading} />
                </section>
             </div>
          )}

          {activeTab === 'competitions' && (
             <div className="space-y-12">
                <header>
                   <h2 className="text-4xl font-black text-white tracking-tighter mb-4">My Competitions</h2>
                   <p className="text-zinc-500 text-lg">Manage your active research challenges and check deadlines.</p>
                </header>
                <ContestGrid competitions={myCompetitions} loading={compsLoading} />
             </div>
          )}

          {activeTab === 'stats' && (
             <div className="space-y-12">
                <header>
                   <h2 className="text-4xl font-black text-white tracking-tighter mb-4">Performance Stats</h2>
                   <p className="text-zinc-500 text-lg">Deep dive into your competitive programming progress.</p>
                </header>
                
                <div className="aspect-[21/9] bg-zinc-950 border border-zinc-900 rounded-[3rem] p-12 flex items-center justify-center">
                   <p className="text-zinc-600 font-bold uppercase tracking-[0.2em] text-sm">Visual Analytics Coming Soon</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-8">
                      <h4 className="text-white font-bold mb-6">Submission History</h4>
                      <div className="h-48 flex items-end gap-2 px-4">
                         {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
                           <div key={i} className="flex-1 bg-zinc-900 rounded-t-lg relative group">
                              <div 
                                style={{ height: `${h}%` }} 
                                className="absolute bottom-0 left-0 right-0 bg-blue-600/20 group-hover:bg-blue-600 transition-all rounded-t-lg"
                              />
                           </div>
                         ))}
                      </div>
                   </div>
                   <div className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-8">
                      <h4 className="text-white font-bold mb-6">Competency Map</h4>
                      <div className="relative w-48 h-48 mx-auto">
                         <div className="absolute inset-0 border-8 border-zinc-900 rounded-full" />
                         <div className="absolute inset-0 border-8 border-blue-600 border-t-transparent border-r-transparent rounded-full -rotate-45" />
                         <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl font-black text-white tracking-tighter">74%</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: any, icon: any, color?: string }> = ({ label, value, icon: Icon, color = "zinc" }) => (
  <div className="bg-zinc-950 border border-zinc-900 rounded-[2rem] p-8 group hover:border-blue-600/30 transition-all duration-500">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
      color === 'blue' ? 'bg-blue-600/10 text-blue-500' : 'bg-zinc-900 text-zinc-400'
    } group-hover:bg-blue-600 group-hover:text-white transition-colors`}>
      <Icon size={24} />
    </div>
    <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] block mb-2">{label}</span>
    <span className="text-4xl font-black text-white tracking-tighter">{value}</span>
  </div>
);
