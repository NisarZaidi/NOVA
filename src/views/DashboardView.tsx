import React, { useState } from 'react';
import {
  AppWindow,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cpu,
  FolderSearch,
  Globe,
  HardDrive,
  MemoryStick,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import { VoiceOrb } from '../components/VoiceOrb';
import {
  ActivityLogEntry,
  ConversationThread,
  LocalAIModel,
  LocalAIStatus,
  NavSection,
  QuickActionCardItem,
  SystemResourceMetric,
  VoiceState,
} from '../types/nova';

interface DashboardViewProps {
  userName: string;
  aiStatus: LocalAIStatus;
  voiceState: VoiceState;
  liveTranscript: string;
  activeChatModel?: LocalAIModel;
  accentPalette: 'cyan-violet' | 'pure-cyan' | 'indigo-blue';
  resources: SystemResourceMetric[];
  quickActions: QuickActionCardItem[];
  threads: ConversationThread[];
  recentActivity: ActivityLogEntry[];
  onToggleVoice: () => void;
  onSubmitCommand: (command: string, modality: 'voice' | 'text') => void;
  onQuickAction: (action: QuickActionCardItem) => void;
  onSelectThread: (threadId: string) => void;
  onNavigate: (section: NavSection) => void;
}

const RESOURCE_ICONS: Record<SystemResourceMetric['id'], React.ComponentType<{ className?: string }>> = {
  ram: MemoryStick,
  cpu: Cpu,
  gpu: Terminal,
  storage: HardDrive,
};

const QUICK_ACTION_ICONS: Record<
  QuickActionCardItem['category'],
  React.ComponentType<{ className?: string }>
> = {
  applications: AppWindow,
  files: FolderSearch,
  browser: Globe,
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  aiStatus,
  voiceState,
  liveTranscript,
  activeChatModel,
  accentPalette,
  resources,
  quickActions,
  threads,
  recentActivity,
  onToggleVoice,
  onSubmitCommand,
  onQuickAction,
  onSelectThread,
  onNavigate,
}) => {
  const [commandInput, setCommandInput] = useState('');
  const isOnline = aiStatus === 'online';
  const isListening = voiceState === 'listening';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandInput.trim();
    if (!trimmed) return;
    onSubmitCommand(trimmed, 'text');
    setCommandInput('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-8">
      {/* Welcome Header & Local AI Summary */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.07] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Local Desktop Workspace · Open Source Edition
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white text-balance">
            Welcome back, {userName}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Issue natural voice or text commands to stage app launches, file searches, and screen-aware routines locally.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('models')}
          className="self-start md:self-auto flex items-center gap-3 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#12161E] hover:bg-slate-50 dark:hover:bg-[#171C26] transition-colors text-left"
        >
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">Active Local Model</div>
            <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {activeChatModel ? activeChatModel.name : 'No model selected'}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {isOnline ? `${activeChatModel?.quantization ?? 'Q4_K_M'} · Offline Ready` : 'Model Paused'}
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Primary Focal Anchor: Animated Voice Orb + Transcription + Text Command */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] px-6 py-8 sm:py-10">
        <div className="max-w-2xl mx-auto flex flex-col items-center text-center">
          <VoiceOrb
            voiceState={voiceState}
            aiStatus={aiStatus}
            accentPalette={accentPalette}
            size="lg"
            onToggleVoice={onToggleVoice}
          />

          {/* Microphone Activation & Transcription Bar */}
          <div className="mt-6 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onToggleVoice}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isListening
                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                    : 'bg-slate-900 text-white dark:bg-white text-sm dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Stop Listening' : 'Activate Microphone'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Assistant Thread</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Live Transcription Area */}
            <div
              aria-live="polite"
              className="min-h-[54px] px-4 py-3 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-[#0D1016] text-left flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isListening ? 'Live Voice Transcription' : 'Voice & Command Transcript'}
                </div>
                <p className="mt-0.5 text-sm text-slate-800 dark:text-slate-200 truncate">
                  {liveTranscript}
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                Whisper v3 Turbo
              </span>
            </div>

            {/* Text Command Input */}
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder={
                  isOnline
                    ? 'Type a desktop command, e.g. "Open VS Code" or "Search project files"...'
                    : 'Local AI is offline — switch Online to preview commands...'
                }
                className="w-full h-12 pl-4 pr-12 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#0D1016] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
              />
              <button
                type="submit"
                disabled={!commandInput.trim()}
                aria-label="Send command"
                className="absolute right-2 p-2 rounded-lg text-slate-500 hover:text-cyan-500 disabled:opacity-35 disabled:hover:text-slate-500 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Quick Action Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Quick Actions
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('control')}
            className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
          >
            Configure Computer Control
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((item) => {
            const Icon = QUICK_ACTION_ICONS[item.category];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickAction(item)}
                className="group text-left p-5 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] hover:border-cyan-500/40 dark:hover:border-cyan-400/35 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-cyan-600 dark:text-cyan-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                    {item.shortcut}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                    {item.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate">
                  {item.targetPathOrUrl}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* System Resource Monitoring */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            System Resources
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Sampled host telemetry profile
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {resources.map((res) => {
            const Icon = RESOURCE_ICONS[res.id];
            return (
              <div
                key={res.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Icon className="w-4 h-4 text-slate-400" />
                    {res.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {res.percentage}%
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">
                    {res.usedLabel}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    / {res.totalLabel}
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    style={{ width: `${res.percentage}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                  />
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {res.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Recent Conversations & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Conversations
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {threads.slice(0, 3).map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectThread(thread.id);
                  onNavigate('assistant');
                }}
                className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {thread.title}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {thread.summary}
                  </p>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                  {thread.updatedAt}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              Audit Log
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {recentActivity.slice(0, 4).map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onNavigate('activity')}
                className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {entry.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : entry.status === 'awaiting_confirmation' ? (
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {entry.actionTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {entry.source} · {entry.target}
                    </div>
                  </div>
                </div>

                <span className="flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                  <Clock className="w-3 h-3" />
                  {entry.timestamp}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
