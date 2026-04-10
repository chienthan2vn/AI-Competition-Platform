import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, User, LayoutDashboard, Trophy } from 'lucide-react';

export const Header: React.FC = () => {
  const { isAuthenticated, user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    clearAuth();
    navigate('/');
  };

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-900 bg-black/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
            <Trophy className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">AI Arena</span>
        </Link>

        <nav className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              <Link 
                to="/competitions" 
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
              >
                Explore
              </Link>
              <Link 
                to={user?.role === 'user' ? '/dashboard' : '/admin/dashboard'} 
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
              <div className="h-4 w-[1px] bg-zinc-800" />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800">
                  <User size={14} className="text-blue-500" />
                  <span className="text-xs font-semibold">{user?.username}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-zinc-400 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="px-5 py-2 bg-white text-black text-sm font-bold rounded-xl hover:bg-zinc-200 transition-all active:scale-95"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
