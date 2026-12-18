import React from 'react';
import {
  Activity,
  Bot,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Eye,
  LayoutDashboard,
  MonitorCog,
  Settings,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { LocalAIStatus, NavSection } from '../types/nova';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  aiStatus: LocalAIStatus;
  pendingConfirmationsCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assistant', label: 'Assistant', icon: Bot },
  { id: 'control', label: 'Computer Control', icon: MonitorCog },
  { id: 'vision', label: 'Vision', icon: Eye },
  { id: 'memory', label: 'Memory', icon: Database },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'models', label: 'AI Models', icon: Cpu },
  { id: 'activity', label: 'Activity History', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  aiStatus,
  pendingConfirmationsCount,
}) => {
  const isOnline = aiStatus === 'online';

  return (
    <aside
      aria-label="Primary Workspace Navigation"
      className={`flex flex-col shrink-0 border-r border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#101319] transition-[width] duration-200 ease-out ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
    >
      {/* Brand header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200 dark:border-white/[0.07]">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 rounded-md"
        >
          {/* Minimal NOVA geometric emblem */}
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 via-blue-500/15 to-violet-500/25 border border-cyan-500/30 shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-cyan-500 dark:text-cyan-400" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
          </span>
          {!collapsed && (
            <span className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              NOVA
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const showPendingCount = item.id === 'activity' && pendingConfirmationsCount > 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                collapsed ? 'justify-center px-0' : 'justify-between'
              } ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-cyan-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>

              {!collapsed && showPendingCount && (
                <span className="font-mono text-xs tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                  {pendingConfirmationsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Local AI Status summary */}
      <div className="p-3 border-t border-slate-200 dark:border-white/[0.07]">
        <button
          type="button"
          onClick={() => onSelectSection('models')}
          title={collapsed ? (isOnline ? 'Local AI Online' : 'Local AI Offline') : undefined}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-[#141821] hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors text-left ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          {isOnline ? (
            <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <WifiOff className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                {isOnline ? 'Local AI Online' : 'Local AI Offline'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                {isOnline ? 'llama.cpp · Air-Gapped' : 'Engine Paused'}
              </div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
