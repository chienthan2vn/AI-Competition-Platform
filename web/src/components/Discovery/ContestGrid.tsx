import React from 'react';
import { Trophy } from 'lucide-react';
import { ContestCard } from './ContestCard';

interface ContestGridProps {
  competitions: any[];
  loading?: boolean;
}

export const ContestGrid: React.FC<ContestGridProps> = ({ competitions, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-zinc-950 border border-zinc-900 rounded-[2.5rem] p-8 animate-pulse">
            <div className="aspect-[16/9] bg-zinc-900 rounded-[1.5rem] mb-8" />
            <div className="h-8 bg-zinc-900 rounded-lg w-3/4 mb-4" />
            <div className="h-4 bg-zinc-900 rounded-lg w-full mb-2" />
            <div className="h-4 bg-zinc-900 rounded-lg w-5/6 mb-6" />
            <div className="h-px bg-zinc-900 mb-6" />
            <div className="flex justify-between items-center">
              <div className="h-4 bg-zinc-900 rounded-lg w-24" />
              <div className="w-10 h-10 rounded-full bg-zinc-900" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (competitions.length === 0) {
    return (
      <div className="col-span-full py-24 text-center bg-zinc-950 border border-dashed border-zinc-900 rounded-[3rem]">
        <Trophy size={48} className="text-zinc-800 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-white mb-2">No active competitions</h2>
        <p className="text-zinc-500">Check back later for new scientific challenges.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {competitions.map((comp) => (
        <ContestCard key={comp.id} competition={comp} />
      ))}
    </div>
  );
};
