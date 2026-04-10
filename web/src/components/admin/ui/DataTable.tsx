import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal, Check } from 'lucide-react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

export interface RowAction<T> {
  label: string;
  icon?: React.ElementType;
  onClick: (item: T) => void;
  variant?: 'danger' | 'default';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  onBatchAction?: (selectedIds: string[]) => void;
  rowActions?: RowAction<T>[];
  getRowActions?: (item: T) => RowAction<T>[];
}

export function DataTable<T extends { id: string }>({ 
  columns, 
  data, 
  pageSize = 10,
  onBatchAction,
  rowActions,
  getRowActions
}: DataTableProps<T>) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  
  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(item => item.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Table Toolbar */}
      {selectedIds.length > 0 && onBatchAction && (
        <div className="flex items-center gap-4 bg-blue-600/10 border border-blue-600/20 p-4 rounded-2xl animate-in fade-in slide-in-from-top-2">
          <span className="text-sm font-bold text-blue-500">{selectedIds.length} items selected</span>
          <button 
            onClick={() => onBatchAction(selectedIds)}
            className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all active:scale-95"
          >
            Delete Selected
          </button>
        </div>
      )}

      <div className="glass-card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="p-5 text-left w-10">
                  <button 
                    onClick={toggleSelectAll}
                    className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${
                      selectedIds.length === data.length 
                        ? 'bg-blue-600 border-blue-600' 
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    {selectedIds.length === data.length && <Check size={14} className="text-white" />}
                  </button>
                </th>
                {columns.map((col, idx) => (
                  <th key={idx} className={`p-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ${col.className}`}>
                    {col.header}
                  </th>
                ))}
                <th className="p-5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {data.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-5">
                    <button 
                      onClick={() => toggleSelect(item.id)}
                      className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${
                        selectedIds.includes(item.id) 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'border-white/10 group-hover:border-white/20'
                      }`}
                    >
                      {selectedIds.includes(item.id) && <Check size={14} className="text-white" />}
                    </button>
                  </td>
                  {columns.map((col, idx) => (
                    <td key={idx} className={`p-5 text-sm font-medium text-slate-300 ${col.className}`}>
                      {typeof col.accessor === 'function' ? col.accessor(item) : (item[col.accessor] as React.ReactNode)}
                    </td>
                  ))}
                  <td className="p-5 relative">
                    <button 
                      onClick={() => setActiveMenu(activeMenu === item.id ? null : item.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 text-slate-600 hover:text-white transition-all"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                    
                    {activeMenu === item.id && (rowActions || getRowActions) && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setActiveMenu(null)}
                        />
                        <div className="absolute right-12 top-0 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-20 py-2 animate-in fade-in zoom-in-95 duration-200">
                          {(getRowActions ? getRowActions(item) : (rowActions || [])).map((action, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                action.onClick(item);
                                setActiveMenu(null);
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all hover:bg-white/5 ${
                                action.variant === 'danger' ? 'text-red-400' : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {action.icon && <action.icon size={16} />}
                              {action.label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-5 border-t border-white/5 flex items-center justify-between bg-white/[0.01]">
          <p className="text-xs text-slate-500 font-bold tracking-tight">
            Showing <span className="text-slate-300">1</span> to <span className="text-slate-300">{Math.min(data.length, pageSize)}</span> of <span className="text-slate-300">{data.length}</span> results
          </p>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg border border-white/5 text-slate-500 hover:text-white hover:bg-white/5 transition-all">
              <ChevronLeft size={18} />
            </button>
            <button className="p-2 rounded-lg border border-white/5 text-slate-500 hover:text-white hover:bg-white/5 transition-all">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
