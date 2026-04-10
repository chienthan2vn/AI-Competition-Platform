import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';
import { 
  LayoutDashboard, 
  Users, 
  Trophy, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  Activity
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = React.useState(false);
  const { clearAuth, user } = useAuthStore();
  const addToast = useToastStore(state => state.addToast);

  const handleLogout = () => {
    clearAuth();
    navigate('/');
    addToast('Logged out successfully', 'info');
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addToast(`Searching for: ${e.currentTarget.value}`, 'info');
    }
  };

  const handleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Users, label: 'User Management', path: '/admin/users', superAdminOnly: true },
    { icon: Trophy, label: 'Competitions', path: '/admin/competitions' },
    { icon: Activity, label: 'System Health', path: '/admin/health' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ].filter(item => !item.superAdminOnly || user?.role === 'super_admin');

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-72 glass-panel fixed inset-y-0 left-0 z-50 flex flex-col animate-in slide-in-from-left duration-500 fill-mode-both">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Trophy className="text-white" size={24} />
            </div>
            <span className="text-xl font-black tracking-tighter text-white uppercase">Control <span className="text-blue-500">Center</span></span>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  isActive(item.path)
                    ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={20} className={isActive(item.path) ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/5 transition-all w-full group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold text-sm tracking-tight">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 flex flex-col">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 sticky top-0 bg-[#020617]/80 backdrop-blur-md z-40">
          <div className="relative w-96 group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
            </div>
            <input 
              type="text" 
              placeholder="Quick search commands..." 
              onKeyDown={handleSearch}
              className="w-full bg-white/5 border border-white/5 rounded-full py-2.5 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 transition-all"
            />
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={handleNotifications}
              className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors relative"
            >
              <Bell size={20} className="text-slate-400" />
              <div className="absolute top-3 right-3 w-2 h-2 bg-blue-600 rounded-full border-2 border-[#020617]" />
            </button>
            
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 top-16 w-80 glass-card z-50 p-0 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-white">System Notifications</span>
                    <span className="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer">Mark all as read</span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <div className="p-8 text-center">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <Bell size={20} className="text-slate-600" />
                      </div>
                      <p className="text-sm font-bold text-white mb-1">All caught up!</p>
                      <p className="text-[10px] text-slate-500 font-medium">No new system alerts or security warnings at this time.</p>
                    </div>
                  </div>
                  <div className="p-3 border-t border-white/10 bg-white/[0.02] text-center">
                    <button className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">View All Activities</button>
                  </div>
                </div>
              </>
            )}

            <div className="h-8 w-[1px] bg-white/5" />
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden md:block">
                <p className="text-xs font-black text-white uppercase tracking-wider">
                  {user?.role?.replace('_', ' ') || 'Admin'}
                </p>
                <p className="text-[10px] text-slate-500 font-bold">id: {user?.id?.split('-')[0] || '---'}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-[1px]">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[10px] font-black uppercase">
                  {(user?.username || user?.full_name || 'AD').substring(0, 2)}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-10 relative">
          {/* Subtle Background Glows */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/5 blur-[100px] pointer-events-none" />
          
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
