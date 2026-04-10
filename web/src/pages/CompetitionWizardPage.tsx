import React from 'react';
import { CompetitionWizard } from '../components/admin/CompetitionWizard';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CompetitionWizardPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-black">
      <div className="fixed top-12 left-12 z-[100]">
         <Link 
            to="/admin/dashboard" 
            className="flex items-center gap-2 text-zinc-600 hover:text-white transition-all font-black uppercase tracking-[0.2em] text-[10px] group"
          >
            <div className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center group-hover:border-zinc-500 transition-colors">
               <ArrowLeft size={16} />
            </div>
            Back to Dashboard
         </Link>
      </div>
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <CompetitionWizard />
      </div>
    </div>
  );
};
