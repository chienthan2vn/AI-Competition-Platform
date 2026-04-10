import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../components/admin/AdminLayout';
import { MetricCard } from '../components/admin/Dashboard/MetricCard';
import { adminService } from '../services/adminService';
import { 
  Users, 
  Trophy, 
  Activity, 
  Target,
  ArrowUpRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useToastStore } from '../store/toastStore';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore(state => state.addToast);

  useEffect(() => {
    adminService.getDashboardStats()
      .then(res => {
        // Defensive check: handle both wrapped and unwrapped data
        const data = res.data || res;
        console.log('Dashboard stats received:', data);
        setStats(data);
      })
      .catch(err => {
        console.error('Dashboard stats fetch failed:', err);
        addToast('Failed to load dashboard stats', 'error');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">System Live Audit</p>
        </div>
        <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Platform Overview</h1>
        <p className="text-slate-500 font-bold">Real-time performance metrics and synchronization status.</p>
      </div>

      {!stats ? (
        <div className="glass-card p-12 text-center">
          <AlertCircle size={40} className="text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Dashboard Data</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            We couldn't retrieve the system metrics. This might be due to a connection issue or insufficient permissions.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <MetricCard 
              label="Total Users" 
              value={stats.total_users ?? 0} 
              icon={Users}
              trend={{ value: 12, isUp: true }}
            />
            <MetricCard 
              label="Active Users (DAU)" 
              value={stats.active_users ?? 0} 
              icon={Activity}
              trend={{ value: 5, isUp: true }}
            />
            <MetricCard 
              label="Global Contests" 
              value={stats.total_competitions ?? 0} 
              icon={Trophy}
            />
            <MetricCard 
              label="Submission Health" 
              value={`${stats.submission_success_rate ?? 0}%`} 
              icon={Target}
              trend={{ value: 2, isUp: true }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Registration Chart */}
            <div className="lg:col-span-2 glass-card">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <TrendingUp className="text-blue-500" size={20} />
                  <h3 className="text-lg font-bold text-white tracking-tight">Registration Trends</h3>
                </div>
                <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs font-bold text-slate-400 outline-none">
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                </select>
              </div>
              
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.recent_registrations || []}>
                    <defs>
                      <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="date" 
                      hide 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#2563eb" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorReg)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="glass-card">
              <div className="flex items-center gap-3 mb-8">
                <Clock className="text-blue-500" size={20} />
                <h3 className="text-lg font-bold text-white tracking-tight">Live Submissions</h3>
              </div>
              <div className="space-y-4">
                {(stats.recent_submissions || []).map((sub: any) => (
                  <div 
                    key={sub.id} 
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        sub.status === 'completed' ? 'bg-emerald-500' :
                        sub.status === 'failed' ? 'bg-rose-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <div className="flex items-center gap-2">
                           <p className="text-xs font-bold text-white tracking-tight">{sub.user}</p>
                           <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">in</span>
                           <Link 
                             to={`/competitions/${sub.competition_slug}`}
                             className="text-[10px] font-bold text-blue-500 hover:underline"
                           >
                             {sub.competition_title}
                           </Link>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold">#{sub.id?.split('-')[0] || '---'}</p>
                      </div>
                    </div>
                    {sub.status === 'completed' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <AlertCircle size={16} className="text-slate-600" />}
                  </div>
                ))}
                {(!stats.recent_submissions || stats.recent_submissions.length === 0) && (
                  <div className="py-8 text-center text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                    No recent submissions
                  </div>
                )}
              </div>
              <button className="w-full mt-6 py-3 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                View All Audit Logs
              </button>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};
