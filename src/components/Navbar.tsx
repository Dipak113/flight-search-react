import React, { useState } from 'react';
import { Plane, Database, RefreshCw, Sparkles, Menu, Bell, ShieldCheck, CheckCircle } from 'lucide-react';
import { statsService } from '../services/statsService';
import { useToast } from '../context/ToastContext';

export interface NavbarProps {
  activeTab?: string;
  onTabChange?: (tab: any, params?: any) => void;
  onToggleSidebar?: () => void;
  onMenuToggle?: () => void;
  onRefreshData?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onToggleSidebar,
  onMenuToggle,
  onRefreshData,
}) => {
  const { success, error } = useToast();
  const [resetting, setResetting] = useState(false);

  const handleToggle = () => {
    if (typeof onToggleSidebar === 'function') onToggleSidebar();
    if (typeof onMenuToggle === 'function') onMenuToggle();
  };

  const handleResetData = async () => {
    try {
      setResetting(true);
      const msg = await statsService.resetSeedData();
      success('Database Seeded', msg);
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      error('Reset Failed', err.message || 'Could not reset sample data');
    } finally {
      setResetting(false);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs shadow-blue-200">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight">SkyFlow Flight App</h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                MongoDB Connected
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Database Reset / Re-seed Button */}
        <button
          onClick={handleResetData}
          disabled={resetting}
          title="Reset database to pristine sample flight catalog"
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all border border-slate-200"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-600 ${resetting ? 'animate-spin' : ''}`} />
          <span>{resetting ? 'Seeding...' : 'Reset Sample Data'}</span>
        </button>

        <div className="h-4 w-px bg-slate-200 hidden sm:block" />

        {/* Server & DB status badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <Database className="w-3.5 h-3.5 text-blue-600" />
          <span className="font-mono text-[11px] font-medium hidden md:inline">flight_app</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>
      </div>
    </header>
  );
};
