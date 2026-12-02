import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react';
import React from 'react';
import { NavLink } from 'react-router-dom';

export interface SidebarItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  end?: boolean;
}

interface SidebarProps {
  items: SidebarItem[];
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function Sidebar({
  items,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const navContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-white border-r border-slate-200">
        {/* Compact Logo in top-left corner */}
        <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none"
          >
            <img
              src="/assets/aistudio/LOGO_2b8ed9de.png"
              alt="DueMate"
              className="h-9 w-9 object-contain rounded-lg shrink-0"
            />
            {!isCompact && (
              <span className="font-display text-lg font-bold tracking-tight text-[#111C50] whitespace-nowrap truncate">
                DueMate
              </span>
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 text-slate-400 hover:text-[#111C50] hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Sidebar Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={isMobile ? onCloseMobile : undefined}
              title={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E9E5FF] text-[#111C50]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                } ${isCompact ? 'justify-center px-2' : ''}`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                {!isCompact && <span className="truncate">{item.label}</span>}
              </div>
              {!isCompact && typeof item.badge === 'number' && item.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-mono tabular-nums font-semibold bg-[#6038E8] text-white rounded-md">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onLogout}
            title={isCompact ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap ${
              isCompact ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#111C50]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
