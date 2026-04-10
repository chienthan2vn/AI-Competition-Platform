import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DataTable } from '../../components/admin/ui/DataTable';
import { adminService } from '../../services/adminService';
import { Shield, Mail, Calendar, User as UserIcon, Trash2, Edit3, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore(state => state.addToast);

  const fetchUsers = async () => {
    try {
      const res = await adminService.getUsers();
      setUsers(res.data || []);
    } catch (err) {
      addToast('Failed to fetch users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBatchDelete = async (ids: string[]) => {
    if (!window.confirm(`Are you sure you want to delete ${ids.length} users?`)) return;
    try {
      await adminService.batchDeleteUsers(ids);
      addToast('Users deleted successfully', 'success');
      fetchUsers();
    } catch (err) {
      addToast('Failed to delete users', 'error');
    }
  };

  const promoteUser = async (user: any) => {
    try {
      await adminService.promoteUser(user.id, { role: 'organizer' });
      addToast(`User ${user.username} promoted to Organizer`, 'success');
      fetchUsers();
    } catch (err) {
      addToast('Failed to promote user', 'error');
    }
  };

  const userActions = (user: any) => [
    { label: 'Edit Profile', icon: Edit3, onClick: (u: any) => addToast(`Edit ${u.username} coming soon`, 'info') },
    { 
      label: user.role === 'organizer' ? 'Demote to User' : 'Promote to Organizer', 
      icon: user.role === 'organizer' ? ArrowDownCircle : ArrowUpCircle, 
      onClick: (u: any) => user.role === 'organizer' ? demoteUser(u) : promoteUser(u) 
    },
    { label: 'Delete User', icon: Trash2, onClick: (u: any) => handleBatchDelete([u.id]), variant: 'danger' as const },
  ];

  const demoteUser = async (user: any) => {
    try {
      await adminService.promoteUser(user.id, { role: 'user' });
      addToast(`User ${user.username} demoted to User`, 'success');
      fetchUsers();
    } catch (err) {
      addToast('Failed to demote user', 'error');
    }
  };

  const columns = [
    {
      header: 'User',
      accessor: (user: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
            <UserIcon size={20} className="text-slate-500" />
          </div>
          <div>
            <Link to={`/admin/users/${user.id}`} className="font-bold text-white tracking-tight hover:text-blue-500 transition-colors">
              {user.username}
            </Link>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user.id}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: (user: any) => (
        <div className="flex items-center gap-2">
          <Mail size={14} className="text-slate-600" />
          <span className="text-slate-400">{user.email}</span>
        </div>
      ),
    },
    {
      header: 'Role',
      accessor: (user: any) => (
        <div className="flex items-center gap-2">
          <Shield size={14} className={
            user.role === 'super_admin' ? 'text-blue-500' :
            user.role === 'organizer' ? 'text-amber-500' : 'text-slate-600'
          } />
          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${
            user.role === 'super_admin' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
            user.role === 'organizer' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
            'bg-slate-500/10 text-slate-500 border border-slate-500/20'
          }`}>{user.role}</span>
        </div>
      ),
    },
    {
      header: 'Joined',
      accessor: (user: any) => (
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-slate-600" />
          <span className="text-slate-400">{new Date(user.created_at).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (user: any) => (
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => addToast(`Edit ${user.username} coming soon`, 'info')}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-white"
            title="Edit Profile"
          >
            <Edit3 size={16} />
          </button>
          <button 
            onClick={() => user.role === 'organizer' ? demoteUser(user) : promoteUser(user)}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-amber-500"
            title={user.role === 'organizer' ? 'Demote to User' : 'Promote to Organizer'}
          >
            {user.role === 'organizer' ? <ArrowDownCircle size={16} /> : <ArrowUpCircle size={16} />}
          </button>
          <button 
            onClick={() => handleBatchDelete([user.id])}
            className="w-9 h-9 rounded-lg border border-white/5 flex items-center justify-center hover:bg-white/5 transition-all text-slate-400 hover:text-red-500"
            title="Delete User"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="mb-10">
        <h1 className="text-4xl font-black text-white tracking-tighter mb-2">User Management</h1>
        <p className="text-slate-500 font-bold">Monitor and manage all platform participants and organizers.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable 
          columns={columns} 
          data={users} 
          onBatchAction={handleBatchDelete}
          getRowActions={userActions}
        />
      )}
    </AdminLayout>
  );
};
