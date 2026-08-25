import React from 'react';
import {
  LayoutDashboard,
  Building2,
  Search,
  History,
  Plane,
  PlusCircle,
  FolderPlus,
  SlidersHorizontal,
  Compass,
  X,
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'airports'
  | 'search-create'
  | 'searches'
  | 'search-details'
  | 'flights'
  | 'flight-create'
  | 'flight-explorer';

export interface SidebarProps {
  activeTab: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  onTabChange?: (tab: NavTab) => void;
  isOpen?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
  onCloseMobile?: () => void;
  stats?: {
    airports: number;
    searches: number;
    flights: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onTabChange,
  isOpen,
  isMobileOpen,
  onClose,
  onCloseMobile,
  stats,
}) => {
  const isMenuOpen = isOpen ?? isMobileOpen ?? false;
  
  const handleNav = (tab: NavTab) => {
    if (typeof onSelectTab === 'function') {
      onSelectTab(tab);
    }
    if (typeof onTabChange === 'function') {
      onTabChange(tab);
    }
    if (typeof onClose === 'function') {
      onClose();
    }
    if (typeof onCloseMobile === 'function') {
      onCloseMobile();
    }
  };

  const handleClose = () => {
    if (typeof onClose === 'function') {
      onClose();
    }
    if (typeof onCloseMobile === 'function') {
      onCloseMobile();
    }
  };
  const navSections = [
    {
      title: 'Main Navigation',
      items: [
        {
          id: 'dashboard' as NavTab,
          label: 'Dashboard',
          icon: LayoutDashboard,
          badge: null,
        },
        {
          id: 'flight-explorer' as NavTab,
          label: 'Search Flights',
          icon: Compass,
          badge: 'Live',
        },
        {
          id: 'searches' as NavTab,
          label: 'Search History',
          icon: History,
          badge: stats?.searches ? String(stats.searches) : null,
        },
        {
          id: 'flights' as NavTab,
          label: 'All Flights',
          icon: Plane,
          badge: stats?.flights ? String(stats.flights) : null,
        },
        {
          id: 'airports' as NavTab,
          label: 'Airports Registry',
          icon: Building2,
          badge: stats?.airports ? String(stats.airports) : null,
        },
      ],
    },
    {
      title: 'Management & Creation',
      items: [
        {
          id: 'search-create' as NavTab,
          label: 'Create Search',
          icon: Search,
          badge: null,
        },
        {
          id: 'flight-create' as NavTab,
          label: 'Add Flight',
          icon: PlusCircle,
          badge: null,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMenuOpen && (
        <div
          onClick={handleClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 w-64 bg-slate-900 text-slate-300 z-50 flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-800 shrink-0 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold">
              <Plane className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">FlightHub OS</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Mongoose + REST</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation items */}
        <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
          {navSections.map((section, idx) => (
            <div key={idx}>
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                {section.title}
              </p>
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-blue-700 text-white'
                              : item.badge === 'Live'
                              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700/50'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Collections:</span>
            <span className="font-mono text-slate-200 font-medium">airports, searches, flights</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-400">
            Converted from Streamlit/MySQL
          </div>
        </div>
      </aside>
    </>
  );
};
