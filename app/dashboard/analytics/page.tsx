"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useApplications } from "@/context/ApplicationContext";
import { useRouter } from "next/navigation";
import { 
  Loader2, 
  ArrowUpRight, 
  BarChart3, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle,
  Percent,
  Briefcase
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

import { Application } from "@/types/application";

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { applications, loading, error } = useApplications();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || (loading && applications.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 font-sans text-[#ededed] bg-[#0b0c0e]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-zinc-500 text-sm animate-pulse">Loading data insights...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Dynamic KPI Metrics
  const total = applications.length;
  const applied = applications.filter((a) => a.status === "Applied").length;
  const oa = applications.filter((a) => a.status === "OA").length;
  const interview = applications.filter((a) => a.status === "Interview").length;
  const offer = applications.filter((a) => a.status === "Offer").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  // Advanced Dynamic Metrics
  const oaClearingRate = oa > 0 ? ((interview / oa) * 100).toFixed(1) : "—";
  const interviewConversionRate = interview > 0 ? ((offer / interview) * 100).toFixed(1) : "—";
  const applicationSuccessRate = total > 0 ? ((offer / total) * 100).toFixed(1) : "—";

  // Pie Chart Data mapping status to colors
  const statusData = [
    { name: "Offer", value: offer, color: "#10b981" },      // Emerald
    { name: "Interview", value: interview, color: "#6366f1" }, // Indigo
    { name: "OA", value: oa, color: "#f59e0b" },            // Amber
    { name: "Applied", value: applied, color: "#3b82f6" },    // Blue
    { name: "Rejected", value: rejected, color: "#f43f5e" },  // Rose
  ].filter((item) => item.value > 0);

  // Fallback for empty Pie chart
  const fallbackStatusData = [
    { name: "No Data", value: 1, color: "#191b1f" }
  ];

  // Bar Chart Data aggregated by month
  const getMonthlyData = (apps: Application[]) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyCounts: { [key: string]: number } = {};

    apps.forEach((app) => {
      try {
        const date = new Date(app.applicationDate);
        if (isNaN(date.getTime())) return;
        const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
        monthlyCounts[key] = (monthlyCounts[key] || 0) + 1;
      } catch (e) {
        // Ignore date parsing error
      }
    });

    const sortedKeys = Object.keys(monthlyCounts).sort((a, b) => {
      const [monthA, yearA] = a.split(" ");
      const [monthB, yearB] = b.split(" ");
      const dateA = new Date(parseInt(yearA), months.indexOf(monthA));
      const dateB = new Date(parseInt(yearB), months.indexOf(monthB));
      return dateA.getTime() - dateB.getTime();
    });

    if (sortedKeys.length === 0) {
      const now = new Date();
      const result = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push({
          month: `${months[d.getMonth()]} ${d.getFullYear()}`,
          applications: 0,
        });
      }
      return result;
    }

    return sortedKeys.map((key) => ({
      month: key,
      applications: monthlyCounts[key],
    }));
  };

  const monthlyData = getMonthlyData(applications);

  // Custom tooltips with matching border colors
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const borderCol = data.color || '#3b82f6';
      return (
        <div 
          className="bg-[#121316] p-3 rounded-lg shadow-xl font-sans text-xs border transition-all"
          style={{ borderColor: borderCol }}
        >
          <p className="font-semibold text-zinc-400">
            {data.name || data.month}
          </p>
          <p className="text-sm font-bold text-white mt-1">
            {payload[0].value} {data.name ? "Applications" : "Submissions"}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-[#ededed] p-8 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-2">
          <BarChart3 className="text-blue-500 animate-pulse" /> Analytics Insights
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Dynamically aggregated metrics and conversion performance.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-6 mb-10 border border-rose-900/30 bg-rose-950/10 rounded-xl text-rose-400 animate-fade-in">
          <AlertCircle size={20} className="shrink-0" />
          <div className="flex-1 text-sm">{error}</div>
        </div>
      )}

      {/* KPI Rates Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {/* KPI 1 */}
        <div className="bg-[#121316]/60 backdrop-blur-md border border-[#191b1f] p-5 rounded-xl transition-all hover:border-zinc-700/80 group">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">OA Clearing Success</span>
            <TrendingUp size={14} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-white flex items-baseline gap-1 group-hover:scale-[1.01] transition-transform">
            {oaClearingRate}{oaClearingRate !== "—" && "%"}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1.5">
            Ratio of OAs leading to interviews
          </p>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#121316]/60 backdrop-blur-md border border-[#191b1f] p-5 rounded-xl transition-all hover:border-zinc-700/80 group">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Interview Conversion</span>
            <CheckCircle2 size={14} className="text-indigo-400" />
          </div>
          <p className="text-3xl font-bold text-white flex items-baseline gap-1 group-hover:scale-[1.01] transition-transform">
            {interviewConversionRate}{interviewConversionRate !== "—" && "%"}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1.5">
            Ratio of interviews converted to offers
          </p>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#121316]/60 backdrop-blur-md border border-[#191b1f] p-5 rounded-xl transition-all hover:border-zinc-700/80 group">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Application Success</span>
            <Percent size={14} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 flex items-baseline gap-1 group-hover:scale-[1.01] transition-transform">
            {applicationSuccessRate}{applicationSuccessRate !== "—" && "%"}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1.5">
            Offers secured relative to total tracks
          </p>
        </div>

        {/* KPI 4 */}
        <div className="bg-[#121316]/60 backdrop-blur-md border border-[#191b1f] p-5 rounded-xl transition-all hover:border-zinc-700/80 group">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Total Submissions</span>
            <Briefcase size={14} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-blue-400 group-hover:scale-[1.01] transition-transform">
            {total}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1.5">
            Total active applications monitored
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie / Donut Chart */}
        <div className="bg-[#121316]/80 backdrop-blur-md border border-[#191b1f] p-6 rounded-xl shadow-xl flex flex-col hover:border-zinc-800 transition-colors">
          <h2 className="text-md font-medium text-white mb-6 flex items-center gap-2">
            Application Status Distribution
          </h2>
          <div className="flex-1 min-h-[320px] flex items-center justify-center">
            {mounted ? (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={statusData.length > 0 ? statusData : fallbackStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={statusData.length > 1 ? 4 : 0}
                    dataKey="value"
                  >
                    {(statusData.length > 0 ? statusData : fallbackStatusData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#121316" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    content={({ payload }) => (
                      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-6">
                        {(payload || []).map((entry: any, index: number) => (
                          <div key={`legend-${index}`} className="flex items-center gap-2 text-xs text-zinc-400">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span>{entry.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-8 h-8 border-4 border-zinc-800 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-[#121316]/80 backdrop-blur-md border border-[#191b1f] p-6 rounded-xl shadow-xl flex flex-col hover:border-zinc-800 transition-colors">
          <h2 className="text-md font-medium text-white mb-6 flex items-center gap-2">
            Monthly Application Overview
          </h2>
          <div className="flex-1 min-h-[320px] flex items-center justify-center">
            {mounted ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis 
                    dataKey="month" 
                    stroke="#52525b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    dy={10} 
                  />
                  <YAxis 
                    stroke="#52525b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    allowDecimals={false} 
                    dx={-10} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.02)' }} />
                  <Bar 
                    dataKey="applications" 
                    fill="#3b82f6" 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-8 h-8 border-4 border-zinc-800 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}