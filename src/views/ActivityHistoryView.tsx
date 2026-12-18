import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { ActivityLogEntry, ActivityStatus } from '../types/nova';

interface ActivityHistoryViewProps {
  entries: ActivityLogEntry[];
  onResolveConfirmation: (id: string, approved: boolean) => void;
}

export const ActivityHistoryView: React.FC<ActivityHistoryViewProps> = ({
  entries,
  onResolveConfirmation,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | ActivityStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.id ?? null);

  const filtered = entries.filter((entry) => {
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter;
    const matchesSearch =
      entry.actionTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.ipcChannel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const renderStatusMeta = (status: ActivityStatus) => {
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    }
    if (status === 'awaiting_confirmation') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5" />
          Awaiting Confirmation
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5" />
        Failed
      </span>
    );
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-6">
      {/* Filter Toolbar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.07] pb-5">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141821] border border-slate-200 dark:border-white/[0.07] self-start">
          {(
            [
              { id: 'all', label: 'All Actions' },
              { id: 'awaiting_confirmation', label: 'Awaiting Confirmation' },
              { id: 'completed', label: 'Completed' },
              { id: 'failed', label: 'Failed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#212736] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by action or IPC channel..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11141B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
          />
        </div>
      </section>

      {/* Activity List */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] divide-y divide-slate-200 dark:divide-white/[0.06]">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No activity entries found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Stage an action from Dashboard, Assistant, or Computer Control to populate this audit log.
            </p>
          </div>
        ) : (
          filtered.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div key={entry.id} className="transition-colors">
                <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1"
                  >
                    <span className="mt-0.5 text-slate-400 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {entry.actionTitle}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{entry.timestamp}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.source}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono truncate">{entry.target}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 shrink-0 pl-7 sm:pl-0">
                    {renderStatusMeta(entry.status)}

                    {entry.status === 'awaiting_confirmation' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onResolveConfirmation(entry.id, true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveConfirmation(entry.id, false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-12 pb-4 pt-1 text-xs space-y-2 border-t border-slate-100 dark:border-white/[0.04] bg-slate-50/70 dark:bg-[#0D1016]">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                      {entry.details}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>IPC Channel: {entry.ipcChannel}</span>
                      <span>·</span>
                      <span>Confirmation Gate: {entry.requiresConfirmation ? 'Mandatory' : 'Bypassed'}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
};
