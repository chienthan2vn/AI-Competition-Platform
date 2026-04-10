import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { competitionService } from '../services/competitionService';
import { ContestGrid } from '../components/Discovery/ContestGrid';

const CATEGORIES = ['CV', 'NLP', 'Tabular', 'GenAI'];
const PRIZES = ['Cash', 'Swag', 'Points'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const ExploreCompetitionsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    prize_type: '',
    difficulty: '',
    status: 'public'
  });

  const { data: response, isLoading } = useQuery({
    queryKey: ['competitions', search, filters],
    queryFn: () => competitionService.getCompetitions({
      search: search || undefined,
      ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''))
    }),
  });

  const competitions = response?.data || [];

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: prev[key === 'status' ? 'status' : key] === value ? '' : value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      prize_type: '',
      difficulty: '',
      status: 'public'
    });
    setSearch('');
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '' && v !== 'public').length + (search ? 1 : 0);

  return (
    <div className="min-h-screen bg-black p-8 md:p-16">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16">
          <div className="space-y-4">
            <span className="text-blue-500 font-black tracking-[0.3em] text-[10px] uppercase block">
              Global Arena
            </span>
            <h1 className="text-6xl font-black text-white tracking-tighter">Explore <br/>Competitions</h1>
            <p className="text-zinc-500 font-medium text-lg max-w-md">Join the world's best AI researchers and solve complex challenges.</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
             <div className="relative flex-1 md:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search challenges..." 
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
             </div>
             <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`relative p-3 rounded-2xl border transition-all ${
                  showFilters || activeFilterCount > 0 
                  ? 'bg-blue-600 border-blue-500 text-white' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
             >
                <Filter size={20} />
                {activeFilterCount > 0 && !showFilters && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-blue-600 text-[10px] font-black rounded-full flex items-center justify-center border-2 border-black">
                    {activeFilterCount}
                  </span>
                )}
             </button>
          </div>
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div className="mb-12 p-8 bg-zinc-950 border border-zinc-900 rounded-[2.5rem] animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Advanced Filters</h3>
              <button 
                onClick={clearFilters}
                className="text-xs font-bold text-zinc-500 hover:text-white transition-colors flex items-center gap-2"
              >
                Reset All <X size={14} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div>
                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] block mb-4">Category</span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => handleFilterChange('category', cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                        filters.category === cat 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] block mb-4">Prize Type</span>
                <div className="flex flex-wrap gap-2">
                  {PRIZES.map(p => (
                    <button
                      key={p}
                      onClick={() => handleFilterChange('prize_type', p)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                        filters.prize_type === p 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] block mb-4">Difficulty</span>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTIES.map(d => (
                    <button
                      key={d}
                      onClick={() => handleFilterChange('difficulty', d)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                        filters.difficulty === d 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Grid */}
        <ContestGrid competitions={competitions} loading={isLoading} />
      </div>
    </div>
  );
};
