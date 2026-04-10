import React, { useEffect, useState } from 'react';
import { Activity, Database, Server, Loader2, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';

interface HealthData {
  database: string;
  redis: string;
}

const StatusPage = () => {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response: any = await api.get('/system/health');
        setHealth(response.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHealth();
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-24 px-4 space-y-12 relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none" />
      
      <div className="space-y-4">
        <span className="text-blue-500 font-black tracking-[0.3em] text-[10px] uppercase block mb-2">
          Infrastructure Insight
        </span>
        <h1 className="text-5xl font-extrabold text-white tracking-tighter">System Pulse</h1>
        <p className="text-zinc-500 font-medium text-lg max-w-lg">Monitoring our core services and computational environment in real-time.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-white">
              <Server className="text-blue-500 w-5 h-5" />
              API Server
            </h2>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
              loading ? "bg-blue-500/10 text-blue-500" : "bg-emerald-500/10 text-emerald-500"
            }`}>
              {loading ? "Checking..." : "Online"}
            </span>
          </div>
          <p className="text-zinc-500 text-sm leading-relaxed">FastAPI backend services are healthy and responding to requests.</p>
        </div>

        <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-white">
              <Database className="text-purple-500 w-5 h-5" />
              Infrastructure
            </h2>
            {loading ? (
              <Loader2 className="animate-spin text-zinc-500" size={20} />
            ) : (
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                health?.database === "healthy" && health?.redis === "healthy" 
                  ? "bg-emerald-500/10 text-emerald-500" 
                  : "bg-red-500/10 text-red-500"
              }`}>
                {health?.database === "healthy" && health?.redis === "healthy" ? "Healthy" : "Degraded"}
              </span>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-black/50 p-3 rounded-2xl border border-zinc-800/50">
              <span className="text-zinc-400 text-sm font-medium">PostgreSQL</span>
              <span className={`text-sm font-bold ${health?.database === "healthy" ? "text-emerald-500" : "text-red-400"}`}>
                {loading ? "..." : health?.database || "Error"}
              </span>
            </div>
            <div className="flex justify-between items-center bg-black/50 p-3 rounded-2xl border border-zinc-800/50">
              <span className="text-zinc-400 text-sm font-medium">Redis</span>
              <span className={`text-sm font-bold ${health?.redis === "healthy" ? "text-emerald-500" : "text-red-400"}`}>
                {loading ? "..." : health?.redis || "Error"}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {error && !loading && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm animate-in fade-in slide-in-from-bottom-2">
          Failed to connect to API: {error}
        </div>
      )}
    </div>
  );
};

export default StatusPage;
