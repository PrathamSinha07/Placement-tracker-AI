import React from 'react';
import { Briefcase, CheckCircle2, Calendar, Ban } from 'lucide-react';

interface StatCardsProps {
  total: number;
  offers: number;
  interviews: number;
  rejections: number;
}

export default function StatCards({ total, offers, interviews, rejections }: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Total Tracked Card */}
      <div className="bg-[#121316]/50 border border-zinc-800/80 p-5 rounded-2xl hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.05)] transition-all duration-300 group relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500/20 to-blue-500/0"></div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Total Tracked</span>
          <Briefcase size={16} className="text-blue-400" />
        </div>
        <p className="text-3xl font-extrabold text-white group-hover:scale-[1.01] transition-transform">
          {total}
        </p>
      </div>

      {/* Offers Secured Card */}
      <div className="bg-[#121316]/50 border border-zinc-800/80 p-5 rounded-2xl hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.05)] transition-all duration-300 group relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500/20 to-emerald-500/0"></div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Offers Secured</span>
          <CheckCircle2 size={16} className="text-emerald-400" />
        </div>
        <p className="text-3xl font-extrabold text-emerald-400 group-hover:scale-[1.01] transition-transform">
          {offers}
        </p>
      </div>

      {/* Interviews Card */}
      <div className="bg-[#121316]/50 border border-zinc-800/80 p-5 rounded-2xl hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.05)] transition-all duration-300 group relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-500/20 to-amber-500/0"></div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Interviews</span>
          <Calendar size={16} className="text-amber-400" />
        </div>
        <p className="text-3xl font-extrabold text-amber-400 group-hover:scale-[1.01] transition-transform">
          {interviews}
        </p>
      </div>

      {/* Rejections Card */}
      <div className="bg-[#121316]/50 border border-zinc-800/80 p-5 rounded-2xl hover:border-rose-500/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.05)] transition-all duration-300 group relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500/20 to-rose-500/0"></div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Rejections</span>
          <Ban size={16} className="text-rose-400" />
        </div>
        <p className="text-3xl font-extrabold text-rose-400 group-hover:scale-[1.01] transition-transform">
          {rejections}
        </p>
      </div>
    </div>
  );
}
