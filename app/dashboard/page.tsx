'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useApplications } from '@/context/ApplicationContext';
import StatCards from '@/components/dashboard/StatCards';
import ApplicationRow from '@/components/dashboard/ApplicationRow';
import NewRecordModal from '@/components/dashboard/NewRecordModal';
import { Application } from '@/types/application';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Loader2, 
  AlertCircle,
  ArrowUpDown
} from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const {
    applications,
    filteredApplications,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    isModalOpen,
    setIsModalOpen,
    addApplication,
    updateStatus,
    removeApplication,
    refreshApplications
  } = useApplications();

  // Authentication redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Dynamic Greeting States
  const [greeting, setGreeting] = useState('Welcome');
  const [profileName, setProfileName] = useState<string>("");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  useEffect(() => {
    async function loadProfileName() {
      if (!user) return;
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      if (!API_URL) return;

      try {
        const response = await fetch(`${API_URL}/applications?userId=${encodeURIComponent(user.uid)}`, {
          method: "GET",
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (response.ok) {
          const data = await response.json();
          let items: any[] = [];
          if (Array.isArray(data)) items = data;
          else if (data && Array.isArray(data.Items)) items = data.Items;
          else if (data && typeof data.body === 'string') {
            try {
              const parsed = JSON.parse(data.body);
              items = Array.isArray(parsed) ? parsed : (parsed.Items || []);
            } catch (e) {}
          }

          const profile = items.find((i: any) => i && i.isProfile);
          if (profile?.displayName) {
            setProfileName(profile.displayName);
          }
        }
      } catch (err) {
        console.error("Failed to load profile settings for dynamic greeting:", err);
      }
    }
    loadProfileName();
  }, [user]);

  // Delete Modal States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<Application | null>(null);

  // Handle Delete Application Click (Open Confirmation Modal)
  const handleDeleteInitiated = async (applicationId: string) => {
    const app = applications.find((a) => a.applicationId === applicationId);
    if (app) {
      setApplicationToDelete(app);
      setIsDeleteModalOpen(true);
    }
  };

  // Handle Update Status
  const handleUpdateStatus = async (applicationId: string, newStatus: string) => {
    try {
      await updateStatus(applicationId, newStatus);
    } catch (err: any) {
      console.error("Status update error:", err);
    }
  };

  // Handle Delete Application Execution
  const handleDelete = async (applicationId: string) => {
    try {
      await removeApplication(applicationId);
    } catch (err: any) {
      console.error("Delete application error:", err);
    }
  };

  if (authLoading || (loading && applications.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 font-sans text-[#ededed]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-zinc-500 text-sm animate-pulse">Loading dashboard state...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const email = user?.email || "";
  const formatFallbackName = (emailStr: string) => {
    if (!emailStr) return "User";
    const prefix = emailStr.split('@')[0];
    return prefix
      .replace(/[0-9]/g, '') // Strip out digits
      .replace(/[\._]/g, ' ') // Convert dots or underscores to spaces
      .replace(/\b\w/g, c => c.toUpperCase()) // Capitalize each word block
      .trim();
  };
  const userName = profileName || formatFallbackName(email);

  // Dynamic Statistics
  const totalTracked = applications.length;
  const offersSecured = applications.filter((app) => app.status === 'Offer').length;
  const activeInterviews = applications.filter((app) => app.status === 'Interview').length;
  const totalRejections = applications.filter((app) => app.status === 'Rejected').length;

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#ededed] p-8 font-sans selection:bg-blue-500/30">
      {/* Upper Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white select-none">
            {greeting}, <span className="text-blue-400 capitalize">{userName}</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-1 select-none">
            Here is a summary of your active placement tracks.
          </p>
        </div>

        <button 
          onClick={() => {
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-2.5 px-4 rounded-lg shadow-lg shadow-blue-600/10 flex items-center gap-1.5 transition-all select-none cursor-pointer"
        >
          <Plus size={14} /> New Record
        </button>
      </div>

      {/* Stats Cards Section */}
      <div className="mb-10">
        <StatCards 
          total={totalTracked}
          offers={offersSecured}
          interviews={activeInterviews}
          rejections={totalRejections}
        />
      </div>

      {/* Main Content Workspace Layout */}
      <div className="bg-[#121316]/50 border border-[#191b1f] rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-3 text-zinc-500 shrink-0" size={16} />
            <input
              type="text"
              placeholder="Search by company or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/10 focus:outline-none placeholder-zinc-600 transition-all text-xs text-white"
            />
          </div>

          {/* Filtering row */}
          <div className="flex flex-wrap gap-2 shrink-0">
            {['All', 'Applied', 'OA', 'Interview', 'Offer', 'Rejected'].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-zinc-800 text-white border border-zinc-700'
                    : 'bg-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <span className="text-xs text-zinc-500 flex items-center gap-1 select-none"><ArrowUpDown size={12} /> Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700 cursor-pointer"
            >
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
              <option value="Company Name">Company A-Z</option>
            </select>
          </div>
        </div>

        {/* List Stream */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-xs text-zinc-500 animate-pulse font-medium">Synchronizing application records...</p>
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 p-6 border border-rose-900/30 bg-rose-950/10 rounded-xl text-rose-400">
              <AlertCircle size={20} className="shrink-0" />
              <div className="flex-1 text-sm">{error}</div>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 border border-zinc-800/80 bg-[#121316]/20 border-dashed rounded-xl gap-2 text-center">
              <Briefcase size={28} className="text-zinc-600 mb-2" />
              <p className="text-sm text-zinc-400 font-medium">No records match your criteria</p>
              <p className="text-xs text-zinc-600 max-w-[280px]">Add a new application, or modify your filters to see tracking items.</p>
            </div>
          ) : (
            filteredApplications.map((app, index) => {
              const uniqueRowKey = app.applicationId ? `${app.applicationId}-${index}` : `fallback-row-key-${index}`;
              return (
                <ApplicationRow 
                  key={uniqueRowKey}
                  app={app}
                  onUpdateStatus={handleUpdateStatus}
                  onDelete={handleDeleteInitiated}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Modal Backdrop / Overlay dialog */}
      <NewRecordModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={user.uid}
        refreshApplications={refreshApplications}
      />

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && applicationToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => {
                setIsDeleteModalOpen(false);
                setApplicationToDelete(null);
              }}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors text-xl leading-none cursor-pointer"
              title="Close modal"
            >
              &times;
            </button>
            
            <h2 className="text-md font-semibold text-white mb-3 flex items-center gap-2 select-none">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              Delete Tracking Record
            </h2>
            
            <p className="text-sm text-zinc-400 mb-6 leading-relaxed select-none">
              Are you sure you want to permanently delete the application track for <span className="text-white font-semibold">{applicationToDelete.company}</span> as a <span className="text-zinc-350">{applicationToDelete.role}</span>? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setApplicationToDelete(null);
                }}
                className="bg-zinc-850 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs px-4 py-2.5 rounded-lg transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (applicationToDelete) {
                    await handleDelete(applicationToDelete.applicationId);
                    setIsDeleteModalOpen(false);
                    setApplicationToDelete(null);
                  }
                }}
                className="bg-red-650 hover:bg-red-550 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-lg shadow-red-650/10 transition-all active:scale-[0.99] cursor-pointer"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}