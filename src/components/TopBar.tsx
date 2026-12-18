import React from 'react';
import { Mic, MicOff, Power, ShieldAlert } from 'lucide-react';
import { LocalAIStatus, NavSection, VoiceState } from '../types/nova';

interface TopBarProps {
  activeSection: NavSection;
  aiStatus: LocalAIStatus;
  onToggleAIStatus: () => void;
  voiceState: VoiceState;
  onToggleVoice: () => void;
  pendingCount: number;
  onOpenActivity: () => void;
  isElectronConnected: boolean;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  assistant: 'Assistant',
  control: 'Computer Control',
  vision: 'Vision',
  memory: 'Memory',
  skills: 'Skills',
  models: 'AI Models',
  activity: 'Activity History',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  aiStatus,
  onToggleAIStatus,
  voiceState,
  onToggleVoice,
  pendingCount,
  onOpenActivity,
  isElectronConnected,
}) => {
  const isOnline = aiStatus === 'online';
  const isListening = voiceState === 'listening';

  return (
    <header className="h-14 shrink-0 flex items-center justify-between gap-6 px-6 border-b border-slate-200 dark:border-white/[0.07] bg-white/80 dark:bg-[#0B0D11]/90 backdrop-blur-md">
      {/* Left: Section Title + Workspace Context */}
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="font-display text-base font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
          {SECTION_TITLES[activeSection]}
        </h1>
        <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
          /
        </span>
        <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
          {isElectronConnected ? 'Electron Host Connected' : 'Desktop UI Prototype'}
        </span>
      </div>

      {/* Right: Functional Controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        {pendingCount > 0 && (
          <button
            type="button"
            onClick={onOpenActivity}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">{pendingCount} Awaiting Confirmation</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAIStatus}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            isOnline
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25 hover:bg-emerald-500/15'
              : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.05] border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/[0.09]'
          }`}
        >
          <Power className="w-3.5 h-3.5 shrink-0" />
          <span>{isOnline ? 'Local AI Online' : 'Local AI Offline'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleVoice}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            isListening
              ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
              : 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] border border-transparent dark:border-white/10'
          }`}
        >
          {isListening ? <Mic className="w-3.5 h-3.5 shrink-0" /> : <MicOff className="w-3.5 h-3.5 shrink-0" />}
          <span>{isListening ? 'Stop Mic' : 'Voice Trigger'}</span>
        </button>
      </div>
    </header>
  );
};
