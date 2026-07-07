"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useApplications } from "@/context/ApplicationContext";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, Trash2, ChevronDown } from "lucide-react";

const ALL_STATUS_STAGES = [
  { id: 'Applied', label: 'Applied', colorClass: 'text-blue-400 bg-blue-950/40 border-blue-900/30', dotClass: 'bg-blue-400' },
  { id: 'OA', label: 'OA', colorClass: 'text-cyan-400 bg-cyan-950/40 border-cyan-900/30', dotClass: 'bg-cyan-400' },
  { id: 'Interview', label: 'Interview', colorClass: 'text-amber-400 bg-amber-950/40 border-amber-900/30', dotClass: 'bg-amber-400' },
  { id: 'Offer', label: 'Offer Received', colorClass: 'text-emerald-400 bg-emerald-950/40 border-emerald-900/30', dotClass: 'bg-emerald-400' },
  { id: 'Rejected', label: 'Rejected', colorClass: 'text-rose-400 bg-rose-950/30 border-rose-900/20', dotClass: 'bg-rose-400' }
];

function StatusDropdown({
  currentStatus,
  onSelect,
  onOpenChange,
}: {
  currentStatus: string;
  onSelect: (status: string) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        if (onOpenChange) onOpenChange(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onOpenChange]);

  const currentStage = ALL_STATUS_STAGES.find(s => s.id.toUpperCase() === currentStatus?.toUpperCase()) || ALL_STATUS_STAGES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (onOpenChange) onOpenChange(nextOpen);
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-all duration-150 border select-none ${currentStage.colorClass} hover:brightness-125`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${currentStage.dotClass} ${currentStage.id === 'Applied' ? 'animate-pulse' : ''}`} />
        {currentStatus}
        <ChevronDown
          size={12}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-[9999] top-full left-0 mt-1 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl min-w-[150px] block animate-in fade-in slide-in-from-top-1">
          {ALL_STATUS_STAGES.map((stage) => {
            const isActive = stage.id.toUpperCase() === currentStatus?.toUpperCase();
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  onSelect(stage.id);
                  setOpen(false);
                  if (onOpenChange) onOpenChange(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium transition-colors duration-100 cursor-pointer ${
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
  );
}

export default function ApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const {
    applications,
    loading,
    error,
    updateStatus,
    removeApplication,
    refreshApplications,
  } = useApplications();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  async function handleStatusUpdate(applicationId: string, status: string) {
    try {
      await updateStatus(applicationId, status);
    } catch (error) {
      console.error(error);
      alert("Failed to update status.");
    }
  }

  // Inline deletion confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startDeleteConfirm = useCallback((applicationId: string) => {
    // Clear any previous timer
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    setConfirmDeleteId(applicationId);
    // Auto-reset after 4 seconds of inactivity
    resetTimerRef.current = setTimeout(() => {
      setConfirmDeleteId(null);
    }, 4000);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  async function handleDeleteRecord(applicationId: string) {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    try {
      await removeApplication(applicationId);
    } catch (error) {
      console.error(error);
      alert("Failed to delete application.");
    } finally {
      setConfirmDeleteId(null);
    }
  }

  return (
    <main className="text-white font-sans min-h-screen p-8 bg-[#0b0c0e]">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-xl font-bold text-white mb-1 select-none">
            Active Applications
          </h1>
          <p className="text-zinc-400 text-sm select-none">
            Track and manage your placement progress across all active submissions.
          </p>
        </div>

        <button
          onClick={refreshApplications}
          className="text-xs bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold px-4 py-2.5 rounded-lg transition-all cursor-pointer shrink-0"
        >
          Refresh List
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 p-5 mb-8 border border-rose-900/30 bg-rose-950/10 rounded-xl text-rose-400">
          <AlertCircle size={18} className="shrink-0" />
          <div className="flex-1 text-sm">{error}</div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-zinc-500" />
        </div>
      )}

      {/* Empty State */}
      {!loading && applications.length === 0 && (
        <div className="flex flex-col items-center justify-center p-16 border border-zinc-800/80 bg-[#121316]/20 border-dashed rounded-xl gap-2 text-center select-none">
          <p className="text-sm text-zinc-400 font-medium">
            No tracked applications
          </p>
          <p className="text-xs text-zinc-600 max-w-[280px]">
            Add tracking records from the dashboard tab.
          </p>
        </div>
      )}

      {/* Data Table */}
      {!loading && applications.length > 0 && (
        <div className="bg-[#121316]/30 border border-zinc-900/60 rounded-2xl overflow-visible">
          {/* Column Headers */}
          <div className="grid grid-cols-[1.5fr_2fr_1.2fr_1.5fr_0.6fr] items-center gap-4 py-3.5 px-6 border-b border-zinc-900/60">
            <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase select-none">
              Company
            </span>
            <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase select-none">
              Role
            </span>
            <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase select-none">
              Date Applied
            </span>
            <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase select-none">
              Status
            </span>
            <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase select-none text-right">
              Actions
            </span>
          </div>

          {/* Rows */}
          {applications.map((app) => (
            <div
              key={app.applicationId}
              className={`grid grid-cols-[1.5fr_2fr_1.2fr_1.5fr_0.6fr] items-center gap-4 py-4 px-6 border-b border-zinc-900/40 hover:bg-zinc-900/20 transition-colors duration-150 relative ${activeDropdownId === app.applicationId ? 'z-50' : 'z-10'}`}
            >
              {/* Company */}
              <span className="text-sm font-semibold text-white truncate">
                {app.company}
              </span>

              {/* Role */}
              <span className="text-sm text-zinc-400 truncate">
                {app.role}
              </span>

              {/* Date Applied */}
              <span className="text-sm text-zinc-500">
                {new Date(app.applicationDate).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>

              {/* Status Dropdown */}
              <StatusDropdown
                currentStatus={app.status}
                onSelect={(newStatus) =>
                  handleStatusUpdate(app.applicationId, newStatus)
                }
                onOpenChange={(isOpen) => {
                  if (isOpen) {
                    setActiveDropdownId(app.applicationId);
                  } else if (activeDropdownId === app.applicationId) {
                    setActiveDropdownId(null);
                  }
                }}
              />

              {/* Actions */}
              <div className="flex justify-end">
                {confirmDeleteId === app.applicationId ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        handleDeleteRecord(app.applicationId);
                      }}
                      className="bg-red-950/50 hover:bg-red-900 border border-red-800/60 text-red-400 text-xs font-medium px-2.5 py-1 rounded-md transition-colors duration-150 cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
                        setConfirmDeleteId(null);
                      }}
                      className="text-zinc-500 hover:text-zinc-300 text-xs py-1 px-1.5 rounded transition-colors duration-150 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startDeleteConfirm(app.applicationId)}
                    className="text-zinc-500 hover:text-red-400 transition-colors duration-150 p-2 rounded-lg hover:bg-red-950/20 cursor-pointer"
                    title="Delete application"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}


    </main>
  );
}
