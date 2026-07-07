"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  BarChart3,
  BriefcaseBusiness,
  Settings,
  LogOut
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const formatName = (usr: any) => {
    if (!usr) return "User";
    if (usr.displayName) return usr.displayName;
    const prefix = usr.email?.split('@')[0] || '';
    if (!prefix) return 'User';
    return prefix
      .split(/[\._-]/)
      .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const email = user?.email || "";
  const name = formatName(user);
  const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || "U";

  const links = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
    },
    {
      name: "Applications",
      href: "/dashboard/applications",
      icon: BriefcaseBusiness,
    },
    {
      name: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  async function handleLogout() {
    try {
      await logout();
      router.push("/login");
    } catch (e) {
      console.error("Sidebar logout failure:", e);
    }
  }

  return (
    <aside className="w-64 min-h-screen bg-[#0e0f12]/80 backdrop-blur-xl border-r border-zinc-800/60 flex flex-col p-6 shrink-0 transition-all duration-200 ease-in-out">
      <div className="mb-12">
        <h1 className="text-2xl font-bold tracking-tight text-white select-none">
          Placement Tracker
        </h1>
        <p className="text-zinc-500 text-xs mt-2 select-none">
          Job Application Manager
        </p>
      </div>

      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 ease-in-out ${
                isActive
                  ? "bg-blue-600/10 border border-blue-500/20 text-blue-400 font-medium"
                  : "text-zinc-400 border border-transparent hover:bg-zinc-900/40 hover:text-zinc-200"
              }`}
            >
              <Icon size={20} className={isActive ? "text-blue-400 animate-pulse" : "text-zinc-400"} />
              <span className="text-sm font-semibold tracking-tight">{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Profile and Session Logout widget wrapper */}
      <div className="mt-auto pt-6 border-t border-zinc-800/60 flex flex-col gap-3">
        {user ? (
          <>
            <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-800/60 p-3 rounded-xl select-none">
              <div className="w-9 h-9 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-semibold shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-bold text-white truncate leading-tight">
                  {name}
                </p>
                <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                  {email}
                </p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#121316] border border-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <LogOut size={12} /> Sign Out Session
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-800/60 p-3 rounded-xl animate-pulse">
            <div className="w-9 h-9 rounded-full bg-zinc-800 shrink-0"></div>
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-zinc-800 rounded w-16"></div>
              <div className="h-2 bg-zinc-800 rounded w-24"></div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}