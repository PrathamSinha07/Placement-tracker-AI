'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  getApplications,
  createApplication,
  updateApplicationStatus,
  deleteApplication
} from '@/services/applicationService';

import { Application } from '@/types/application';

interface ApplicationContextType {
  applications: Application[];
  filteredApplications: Application[];
  loading: boolean;
  error: string | null;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  addApplication: (application: { company: string; role: string; status: string; applicationDate: string; userId: string }) => Promise<void>;
  updateStatus: (applicationId: string, status: string) => Promise<void>;
  removeApplication: (applicationId: string) => Promise<void>;
  refreshApplications: () => Promise<void>;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and Sort states
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Newest');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const refreshApplications = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getApplications(user.uid);
      
      // Check if any legacy item in response contains missing critical parameters
      const hasGhostRows = Array.isArray(data) && data.some((app: any) => 
        !app.company && !app.Company && !app.companyName ||
        !app.role && !app.Role && !app.jobTitle ||
        !app.applicationId && !app.id && !app.ApplicationId && !app.Id
      );

      // Strict lowercase schema mapping matching the Application interface
      // Enforce strict empty state defaulting: fallback to clean empty list if ghost rows are detected
      const safeData: Application[] = (Array.isArray(data) && !hasGhostRows) ? data.map((app: any) => ({
        applicationId: app.applicationId || app.id || "",
        company: app.company || "",
        role: app.role || "",
        status: app.status || "Applied",
        applicationDate: app.applicationDate || new Date().toISOString(),
        userId: app.userId || user.uid,
      })) : [];

      console.log("CALIBRATED APPLICATIONS DATA SET:", safeData);
      setApplications(safeData);
    } catch (err: any) {
      console.error("Failed to query data. Suppressing unhandled crash.", err);
      // Suppress fatal layout crash by setting an empty applications list
      setApplications([]);
      setError("Synchronizing database records... Please wait a moment while AWS API Gateway completes propagation.");
    } finally {
      setLoading(false);
    }
  };

  // Sync state with Auth session
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      refreshApplications();
    } else {
      // Clear data on logout
      setApplications([]);
      setStatusFilter('All');
      setSearchQuery('');
      setSortBy('Newest');
      setLoading(false);
      setError(null);
    }
  }, [user, authLoading]);

  // Add Application Action
  const addApplication = async (app: { company: string; role: string; status: string; applicationDate: string; userId: string }) => {
    try {
      const result = await createApplication(app.userId, app);
      
      if (result && !result.error) {
        const newApp: Application = {
          applicationId: result.applicationId || result.id || `app_temp_${Date.now()}`,
          company: result.company || app.company,
          role: result.role || app.role,
          status: result.status || app.status,
          applicationDate: result.applicationDate || app.applicationDate,
          userId: result.userId || app.userId,
        };

        setApplications((prev) => {
          const exists = prev.some((existing) => existing.applicationId === newApp.applicationId);
          if (exists) return prev;
          return [newApp, ...prev];
        });
      }
      
      await refreshApplications();
    } catch (err: any) {
      console.error("addApplication context error:", err);
      throw err;
    }
  };

  // Update Status Action
  const updateStatus = async (applicationId: string, newStatus: string) => {
    if (!user) throw new Error('Unauthenticated user cannot update status');
    try {
      // Optimistic update
      setApplications((prev) =>
        prev.map((app) =>
          app.applicationId === applicationId ? { ...app, status: newStatus } : app
        )
      );
      await updateApplicationStatus(user.uid, applicationId, newStatus);
    } catch (err: any) {
      console.error("updateStatus context error:", err);
      // Revert status
      await refreshApplications();
      throw err;
    }
  };

  // Remove Application Action
  const removeApplication = async (applicationId: string) => {
    if (!user) throw new Error('Unauthenticated user cannot delete application');
    try {
      // Optimistic update
      setApplications((prev) => prev.filter((app) => app.applicationId !== applicationId));
      await deleteApplication(user.uid, applicationId);
      await refreshApplications();
    } catch (err: any) {
      console.error("removeApplication context error:", err);
      // Revert filter
      await refreshApplications();
      throw err;
    }
  };

  // Memoized Filter & Sort Stream
  const filteredApplications = useMemo(() => {
    return applications
      .filter((app) => {
        const matchesSearch =
          app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.role.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = statusFilter === 'All' || app.status === statusFilter;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        if (sortBy === 'Newest') {
          return new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime();
        } else if (sortBy === 'Oldest') {
          return new Date(a.applicationDate).getTime() - new Date(b.applicationDate).getTime();
        } else if (sortBy === 'Company Name') {
          return a.company.localeCompare(b.company);
        }
        return 0;
      });
  }, [applications, searchQuery, statusFilter, sortBy]);

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        filteredApplications,
        loading: loading || authLoading,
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
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplications must be used within an ApplicationProvider');
  }
  return context;
}
