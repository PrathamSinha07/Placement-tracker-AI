import React, { useState, useEffect, useRef } from 'react';
import { Clock, Trash2, ChevronDown } from 'lucide-react';
import { Application } from '@/types/application';

interface ApplicationRowProps {
  app: Application;
  onUpdateStatus: (applicationId: string, status: string) => Promise<void>;
  onDelete: (applicationId: string) => Promise<void>;
}

const ALL_STATUS_STAGES = [
  { id: 'Applied', label: 'Applied', colorClass: 'text-blue-400 bg-blue-950/40 border-blue-900/30', dotClass: 'bg-blue-400', borderLeft: 'border-l-blue-500' },
  { id: 'OA', label: 'OA', colorClass: 'text-cyan-400 bg-cyan-950/40 border-cyan-900/30', dotClass: 'bg-cyan-400', borderLeft: 'border-l-cyan-500' },
  { id: 'Interview', label: 'Interview', colorClass: 'text-amber-400 bg-amber-950/40 border-amber-900/30', dotClass: 'bg-amber-400', borderLeft: 'border-l-amber-500' },
  { id: 'Offer', label: 'Offer Received', colorClass: 'text-emerald-400 bg-emerald-950/40 border-emerald-900/30', dotClass: 'bg-emerald-400', borderLeft: 'border-l-emerald-500' },
  { id: 'Rejected', label: 'Rejected', colorClass: 'text-rose-400 bg-rose-950/30 border-rose-900/20', dotClass: 'bg-rose-400', borderLeft: 'border-l-rose-500' }
];

export default function ApplicationRow({ app, onUpdateStatus, onDelete }: ApplicationRowProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentStage = ALL_STATUS_STAGES.find(s => s.id.toUpperCase() === app.status?.toUpperCase()) || ALL_STATUS_STAGES[0];

  return (
    <div
      className={`bg-[#121316]/50 border-l-2 ${currentStage.borderLeft} border-y border-r border-zinc-800/60 hover:border-zinc-700/80 p-4 rounded-r-xl flex justify-between items-center transition-all group hover:bg-[#121316]/80 relative ${dropdownOpen ? 'z-50' : 'z-10'}`}
    >
      <div className="min-w-0 flex-1 pr-4">
        <h3 className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors truncate">
          {app.company}
        </h3>
        <p className="text-xs text-zinc-500 mt-1 truncate">{app.role}</p>
      </div>
      
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-[11px] text-zinc-500 flex items-center gap-1">
          <Clock size={12} />
          {new Date(app.applicationDate).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </span>

        {/* Interactive Status Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-all duration-150 border select-none ${currentStage.colorClass} hover:brightness-125`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${currentStage.dotClass} ${currentStage.id === 'Applied' ? 'animate-pulse' : ''}`} />
            {app.status}
            <ChevronDown
              size={12}
              className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute z-[9999] top-full right-0 mt-1 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl min-w-[150px] block animate-in fade-in slide-in-from-top-1">
              {ALL_STATUS_STAGES.map((stage) => {
                const isActive = stage.id.toUpperCase() === app.status?.toUpperCase();
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => {
                      onUpdateStatus(app.applicationId, stage.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium transition-colors duration-100 cursor-pointer ${
                      isActive
                        ? "bg-zinc-800/60 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${stage.dotClass} ${stage.id === 'Applied' ? 'animate-pulse' : ''}`} />
                    {stage.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            onDelete(app.applicationId);
          }}
          className="text-zinc-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
          title="Delete application"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
