import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DataTable } from '../../components/admin/ui/DataTable';
import { adminService } from '../../services/adminService';
import { Trophy, RefreshCw, Eye, EyeOff, Users, Clock, ExternalLink, Settings2, Database, Trash2, Plus } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';

export const CompetitionMasterListPage: React.FC = () => {
  const [competitions, setCompetitions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore(state => state.addToast);

  const fetchCompetitions = async () => {
    try {
      const res = await adminService.getCompetitions();
      setCompetitions(res.data || []);
    } catch (err) {
      addToast('Failed to fetch competitions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompetitions();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'draft' : 'active';
    try {
      await adminService.toggleCompetitionStatus(id, newStatus);
      addToast(`Competition ${newStatus === 'active' ? 'published' : 'unpublished'}`, 'success');
      fetchCompetitions();
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  const handleForceRefresh = async (id: string) => {
    try {
      await adminService.forceRefreshLeaderboard(id);
      addToast('Leaderboard refresh triggered', 'success');
    } catch (err) {
      addToast('Failed to trigger refresh', 'error');
    }
  };

  const deleteCompetition = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this competition? This action cannot be undone.')) return;
    try {
      await adminService.deleteCompetition(id);
      addToast('Competition deleted successfully', 'success');
      fetchCompetitions();
    } catch (err) {
      addToast('Failed to delete competition', 'error');
    }
  };

  const compActions = [
    { label: 'View Details', icon: ExternalLink, onClick: (comp: any) => window.open(`/competitions/${comp.slug}`, '_blank') },
    { label: 'Manage Dataset', icon: Database, onClick: (comp: any) => addToast(`Dataset management for ${comp.title}`, 'info') },
    { label: 'Edit Rules', icon: Settings2, onClick: (comp: any) => addToast(`Edit rules for ${comp.title}`, 'info') },
    { 
      label: 'Toggle Status', 
      icon: Eye, 
      onClick: (comp: any) => handleToggleStatus(comp.id, comp.status),
      variant: 'default' as const 
    },
    { 
      label: 'Refresh Leaderboard', 
      icon: RefreshCw, 
      onClick: (comp: any) => handleForceRefresh(comp.id) 
    },
    { 
      label: 'Delete Competition', 
      icon: Trash2, 
      onClick: (comp: any) => deleteCompetition(comp.id),
      variant: 'danger' as const
    },
  ];

  const columns = [
    {
      header: 'Competition',
      accessor: (comp: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
            <Trophy size={20} className="text-blue-500" />
          </div>
          <div>
            <Link to={`/competitions/${comp.slug}`} className="font-bold text-white tracking-tight hover:text-blue-500 transition-colors">
              {comp.title}
            </Link>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{comp.slug}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (comp: any) => (
        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${
          comp.status === 'active' ? 'border-emerald-500/30 text-emerald-500 bg-emerald-500/5' :
          'border-amber-500/30 text-amber-500 bg-amber-500/5'
        }`}>
          {comp.status}
        </span>
      ),
    },
    {
      header: 'Participants',
      accessor: (comp: any) => (
        <div className="flex items-center gap-2">
          <Users size={14} className="text-slate-600" />
          <span className="text-slate-300 font-bold">{comp.participant_count || 0}</span>
        </div>
      ),
    },
    {
      header: 'Duration',
      accessor: (comp: any) => (
        <div className="flex items-center gap-2 text-slate-500">
          <Clock size={14} />
          <span className="text-xs font-bold leading-none">
            {new Date(comp.start_date).toLocaleDateString()} - {comp.end_date ? new Date(comp.end_date).toLocaleDateString() : 'Forever'}
          </span>
        </div>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (comp: any) => (
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => handleToggleStatus(comp.id, comp.status)}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-white"
            title={comp.status === 'active' ? 'Unpublish' : 'Publish'}
          >
            {comp.status === 'active' ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button 
            onClick={() => handleForceRefresh(comp.id)}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-blue-500"
            title="Force Leaderboard Refresh"
          >
            <RefreshCw size={16} />
          </button>
          <button 
            onClick={() => deleteCompetition(comp.id)}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-red-500"
            title="Delete Competition"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Competition Control</h1>
          <p className="text-slate-500 font-bold">Global oversight of all platform contests and participant activity.</p>
        </div>
        <Link 
          to="/admin/competitions/new"
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] group"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform" />
          <span>Create New Competition</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable 
          columns={columns} 
          data={competitions} 
          rowActions={compActions}
        />
      )}
    </AdminLayout>
  );
};
