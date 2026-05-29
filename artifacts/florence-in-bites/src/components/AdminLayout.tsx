import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Map, Users, LogOut } from "lucide-react";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();
  const { user } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      }
    });
  };

  // We are forcing a light theme for the admin area by overriding CSS variables in the wrapper
  // It's a clean, professional white/gray theme per the requirements.
  return (
    <div 
      className="min-h-[100dvh] flex flex-col md:flex-row bg-slate-50 text-slate-900 font-sans"
      style={{
        '--background': '210 40% 98%', // slate-50
        '--foreground': '222.2 84% 4.9%',
        '--card': '0 0% 100%',
        '--card-foreground': '222.2 84% 4.9%',
        '--border': '214.3 31.8% 91.4%', // slate-200
        '--input': '214.3 31.8% 91.4%',
        '--primary': '222.2 47.4% 11.2%', // slate-900
        '--primary-foreground': '210 40% 98%',
        '--muted': '210 40% 96.1%',
        '--muted-foreground': '215.4 16.3% 46.9%',
      } as React.CSSProperties}
    >
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-white border-r border-slate-200 shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-200">
          <h1 className="font-serif text-xl font-semibold">Untracked Digital Tours</h1>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Admin Panel</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/admin/tours">
            <a className="flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Map className="w-4 h-4" />
              Tours
            </a>
          </Link>
          <Link href="/admin/users">
            <a className="flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Users className="w-4 h-4" />
              Users
            </a>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="mb-4 px-4 text-sm text-slate-600 truncate">{user?.email}</div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-6 md:p-10 max-w-6xl mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}