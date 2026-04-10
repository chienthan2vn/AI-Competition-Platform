import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Trophy, Shield, Zap, BarChart3 } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();

  const getStartedPath = !isAuthenticated 
    ? '/login' 
    : (user?.role === 'super_admin' || user?.role === 'organizer') 
      ? '/admin/dashboard' 
      : '/competitions';

  return (
    <div className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-32 relative z-10">
        <div className="text-center space-y-8 mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-bold tracking-widest uppercase mb-4 animate-fade-in">
            <Zap size={14} className="text-blue-500" />
            Empowering the next generation of AI
          </div>
          
          <h1 className="text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] max-w-4xl mx-auto">
            Design. Compete. <br/>
            <span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent italic">Innovate.</span>
          </h1>
          
          <p className="text-xl text-zinc-500 max-w-2xl mx-auto leading-relaxed">
            The world's most advanced platform for hosting and participating in AI competitions. 
            Automated evaluation, real-time leaderboards, and secure model hosting.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Link 
              to={getStartedPath} 
              className="px-10 py-4 bg-white text-black hover:bg-zinc-200 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-2xl shadow-white/10"
            >
              {isAuthenticated ? 'Enter Platform' : 'Start Competing Now'}
            </Link>
            {!isAuthenticated && (
              <Link 
                to="/register" 
                className="px-10 py-4 bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-800 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95"
              >
                Create Free Account
              </Link>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Shield className="text-blue-500" />}
            title="Secure Sandboxing"
            description="Run submissions in isolated environments. Complete data privacy and intellectual property protection."
          />
          <FeatureCard 
            icon={<Zap className="text-amber-500" />}
            title="Real-time Evaluation"
            description="Our advanced pipeline processes models instantly, providing immediate feedback on the leaderboard."
          />
          <FeatureCard 
            icon={<BarChart3 className="text-green-500" />}
            title="Insightful Metrics"
            description="Deep dive into model performance with comprehensive analytics and visualization tools."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-[2.5rem] hover:border-zinc-700 transition-colors group">
    <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-zinc-500 leading-relaxed text-sm">{description}</p>
  </div>
);
