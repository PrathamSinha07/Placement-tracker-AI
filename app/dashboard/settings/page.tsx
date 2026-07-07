"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Loader2, 
  Check, 
  ShieldAlert, 
  Settings2,
  User
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  // Profile Inputs state
  const [name, setName] = useState("");
  const [title, setTitle] = useState("Software Engineer Intern");
  const [targetRoles, setTargetRoles] = useState("Frontend Engineer, Software Engineer, Full Stack intern");
  const [biography, setBiography] = useState("");


  
  // Interactive save state variables
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDeleteWarningOpen, setIsDeleteWarningOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Fetch initial profile info on mount
  useEffect(() => {
    setIsMounted(true);

    // 1. Hydrate from localStorage first for immediate rendering
    const savedSettings = localStorage.getItem("user_preference_settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setName(parsed.displayName || "");
        setTitle(parsed.professionalTitle || "");
        setTargetRoles(parsed.targetRoles || "");
        setBiography(parsed.biography || "");

      } catch (e) {}
    }

    // 2. Fetch from DynamoDB as cloud synchronization fallback
    async function loadProfile() {
      if (!user || !API_URL) return;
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
          if (!data) return;
          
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
          if (profile) {
            setName(profile.displayName || "");
            setTitle(profile.professionalTitle || "");
            setTargetRoles(profile.targetRoles || "");
            setBiography(profile.biography || "");

            
            // Sync local storage back
            localStorage.setItem("user_preference_settings", JSON.stringify({
              displayName: profile.displayName || "",
              professionalTitle: profile.professionalTitle || "",
              targetRoles: profile.targetRoles || "",
              biography: profile.biography || "",

            }));
          } else if (!savedSettings) {
            setName(user.displayName || "");
          }
        }
      } catch (err) {
        console.error("Failed to load profile settings from DynamoDB:", err);
      }
    }
    loadProfile();
  }, [user]);

  // Auth check
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  async function handleLogout() {
    try {
      await logout();
      router.push("/login");
    } catch (e) {
      console.error("Settings logout failure:", e);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving || isSuccess) return;

    try {
      setIsSaving(true);
      setIsSuccess(false);

      // Enforce premium simulated transactions latency of 800ms
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Save to localStorage immediately to survive logout cycles
      const settingsPayload = { 
        displayName: name, 
        professionalTitle: title, 
        targetRoles,
        biography
      };
      localStorage.setItem("user_preference_settings", JSON.stringify(settingsPayload));

      if (user && API_URL) {
        const response = await fetch(`${API_URL}/applications`, {
          method: "POST",
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isProfileSettings: true,
            userId: user.uid,
            displayName: name,
            professionalTitle: title,
            targetRoles: targetRoles,
            biography: biography
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to save settings: Status ${response.status}`);
        }
      }

      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      console.error("Save profile settings failed:", err);
      // Fallback local success
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 font-sans text-[#ededed] bg-[#0b0c0e]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-zinc-500 text-sm animate-pulse">Loading settings...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const email = user.email || "";

  const formatFallbackName = (emailStr: string) => {
    if (!emailStr) return "User Profile";
    const prefix = emailStr.split('@')[0];
    return prefix
      .replace(/[0-9]/g, '') // Strip out digits
      .replace(/[\._]/g, ' ') // Convert dots or underscores to spaces
      .replace(/\b\w/g, c => c.toUpperCase()) // Capitalize each word block
      .trim();
  };

  const displayNameToRender = name || formatFallbackName(email);
  const initials = displayNameToRender.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || "U";

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-[#ededed] p-8 font-sans selection:bg-blue-500/30 animate-fade-in">
      {/* Header & Title */}
      <div className="mb-6 select-none border-b border-zinc-800/60 pb-6">
        <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <Settings2 className="text-blue-500" /> Preference Settings
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl mt-1.5 leading-relaxed">
          Manage your application workspace optimization controls, edit display tags, and configure notification alerts.
        </p>
      </div>

      {/* Two-Column Split Deck layout */}
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 mt-8">
        
        {/* Left Sidebar Options Pane */}
        <div className="space-y-1 select-none shrink-0">
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold tracking-tight bg-zinc-900/60 border border-zinc-800/80 text-white">
            <User size={16} className="text-blue-400" />
            Profile
          </div>
        </div>

        {/* Right Layout Panel Content */}
        <div className="space-y-8 max-w-2xl">
          <form onSubmit={handleSaveProfile} className="space-y-8">
            
            {/* Visual initials card widget */}
            <div className="flex items-center gap-4 bg-[#121316]/50 border border-[#191b1f] p-5 rounded-2xl select-none">
              <div className="w-14 h-14 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-lg font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 text-left">
                <p className="text-sm font-bold text-white truncate leading-tight">
                  {displayNameToRender}
                </p>
                <p className="text-xs text-zinc-500 truncate mt-1">
                  {email}
                </p>
              </div>
            </div>

            {/* Inputs Workspace Form Grid */}
            <div className="space-y-5 bg-[#121316]/50 border border-[#191b1f] p-6 rounded-2xl">
              
              {/* Full Name & Professional Title Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-1">
                <div className="relative">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block select-none">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    suppressHydrationWarning={true}
                    className="rounded-lg bg-zinc-950/40 border border-zinc-800 text-sm text-zinc-100 p-3 w-full focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all outline-none placeholder-zinc-600"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                <div className="relative">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block select-none">
                    Professional Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Frontend Engineer"
                    required
                    maxLength={80}
                    suppressHydrationWarning={true}
                    className="rounded-lg bg-zinc-950/40 border border-zinc-800 text-sm text-zinc-100 p-3 w-full focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all outline-none placeholder-zinc-600"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isSaving}
                  />
                </div>
              </div>

              {/* Target Roles */}
              <div className="relative">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block select-none">
                  Target Roles
                </label>
                <input
                  type="text"
                  placeholder="e.g. Backend developer, UI Engineer"
                  required
                  maxLength={150}
                  suppressHydrationWarning={true}
                  className="rounded-lg bg-zinc-950/40 border border-zinc-800 text-sm text-zinc-100 p-3 w-full focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all outline-none placeholder-zinc-655"
                  value={targetRoles}
                  onChange={(e) => setTargetRoles(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              {/* Short Biography textarea element */}
              <div className="relative">
                <div className="flex justify-between items-center mb-2 select-none">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                    Short Biography
                  </label>
                  <span className="text-zinc-600 text-xs">
                    {isMounted ? biography.length : 0}/200
                  </span>
                </div>
                <textarea
                  placeholder="Tell us about yourself..."
                  maxLength={200}
                  suppressHydrationWarning={true}
                  className="rounded-lg bg-zinc-950/40 border border-zinc-800 text-sm text-zinc-100 p-3 w-full h-24 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all outline-none resize-none placeholder-zinc-600"
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  disabled={isSaving}
                />
              </div>
            </div>


            {/* Action buttons */}
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className={`font-semibold text-xs py-2.5 px-5 rounded-lg shadow-lg transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer ${
                  isSuccess 
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/10" 
                    : isSaving
                      ? "bg-blue-800 text-white/80 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/10"
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving Preferences...
                  </>
                ) : isSuccess ? (
                  <>
                    <Check size={14} />
                    Settings Saved!
                  </>
                ) : (
                  "Save Settings"
                )}
              </button>
            </div>
          </form>

          {/* Account Security Danger Zone */}
          <div className="bg-[#121316]/40 border border-rose-950/20 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-rose-400 flex items-center gap-2 select-none">
              <ShieldAlert size={16} className="shrink-0" /> Danger Security Zone
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed select-none">
              Once you log out or delete your account records, user-isolated applications, status tracks, and resume data profiles are completely secured and stored in AWS databases.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={handleLogout}
                className="bg-[#121316] border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300 font-semibold text-xs py-2.5 px-4 rounded-lg transition-all cursor-pointer"
              >
                Sign Out Session
              </button>
              <button
                onClick={() => setIsDeleteWarningOpen(true)}
                className="bg-rose-950/20 hover:bg-rose-900/30 border border-rose-900/20 hover:border-rose-900/40 text-rose-400 font-semibold text-xs py-2.5 px-4 rounded-lg transition-all cursor-pointer"
              >
                Delete Profile Data
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Deletion Secured Confirmation Modal */}
      {isDeleteWarningOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md shadow-2xl relative text-left">
            <button 
              onClick={() => setIsDeleteWarningOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors text-xl leading-none cursor-pointer"
              title="Close modal"
            >
              &times;
            </button>
            
            <h2 className="text-md font-semibold text-white mb-3 flex items-center gap-2 select-none">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              Deletion Process Secured
            </h2>
            
            <p className="text-sm text-zinc-400 mb-6 leading-relaxed select-none">
              The data environment is currently locked down for compliance and security auditing. Please coordinate directly with your system administrators to initiate any profile deletions.
            </p>

            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setIsDeleteWarningOpen(false)}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium py-2.5 px-4 rounded-lg border border-zinc-700 transition-colors cursor-pointer"
              >
                Understood, Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}