import React, { useState } from 'react';
import { Database, Plus, Search, Sliders, Trash2 } from 'lucide-react';
import { MemoryRecord, UserPreferenceItem } from '../types/nova';

interface MemoryViewProps {
  memories: MemoryRecord[];
  preferences: UserPreferenceItem[];
  onDeleteMemory: (id: string) => void;
  onClearMemories: () => void;
  onAddPreference: (pref: Omit<UserPreferenceItem, 'id' | 'updatedAt'>) => void;
  onDeletePreference: (id: string) => void;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  memories,
  preferences,
  onDeleteMemory,
  onClearMemories,
  onAddPreference,
  onDeletePreference,
}) => {
  const [activeTab, setActiveTab] = useState<'memories' | 'preferences'>('memories');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MemoryRecord['category']>('all');

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newScope, setNewScope] = useState<UserPreferenceItem['scope']>('System');

  const filteredMemories = memories.filter((m) => {
    const matchesCategory = categoryFilter === 'all' || m.category === categoryFilter;
    const matchesText =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesText;
  });

  const filteredPreferences = preferences.filter(
    (p) =>
      p.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddPref = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;
    onAddPreference({
      key: newKey.trim(),
      value: newValue.trim(),
      scope: newScope,
    });
    setNewKey('');
    setNewValue('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-6">
      {/* Header & Controls */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.07] pb-5">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141821] border border-slate-200 dark:border-white/[0.07] self-start">
          <button
            type="button"
            onClick={() => setActiveTab('memories')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'memories'
                ? 'bg-white dark:bg-[#212736] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Conversation & Context ({memories.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'preferences'
                ? 'bg-white dark:bg-[#212736] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Saved Preferences ({preferences.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search local memory..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11141B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
            />
          </div>

          {activeTab === 'memories' && memories.length > 0 && (
            <button
              type="button"
              onClick={onClearMemories}
              className="h-9 px-3.5 rounded-lg text-xs font-medium border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors whitespace-nowrap shrink-0"
            >
              Clear All
            </button>
          )}
        </div>
      </section>

      {activeTab === 'memories' ? (
        <section className="space-y-4">
          <div className="flex items-center gap-1.5">
            {(['all', 'conversation', 'context', 'workflow'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white dark:bg-white/[0.1] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredMemories.length === 0 ? (
            <div className="p-12 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No memory records match your filter
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try clearing the search query or switch categories.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] divide-y divide-slate-200 dark:divide-white/[0.06]">
              {filteredMemories.map((mem) => (
                <div
                  key={mem.id}
                  className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {mem.title}
                      </h3>
                      <span className="text-xs text-slate-400 dark:text-slate-500 capitalize">
                        · {mem.category}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                        · {mem.tokenCount} tokens
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
                      {mem.excerpt}
                    </p>
                    <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      Stored {mem.createdAt}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteMemory(mem.id)}
                    aria-label={`Delete memory ${mem.title}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-6">
          {/* Add Preference Form */}
          <form
            onSubmit={handleAddPref}
            className="p-5 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-3 space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Preference Key
              </label>
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="e.g. Default Terminal"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
              />
            </div>
            <div className="md:col-span-5 space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Stored Value
              </label>
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="e.g. Alacritty with zsh"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Scope
              </label>
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as UserPreferenceItem['scope'])}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="System">System</option>
                <option value="Applications">Applications</option>
                <option value="Voice">Voice</option>
                <option value="Privacy">Privacy</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={!newKey.trim() || !newValue.trim()}
                className="w-full h-9 px-4 rounded-lg bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-400 disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>
          </form>

          {/* Preferences List */}
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] divide-y divide-slate-200 dark:divide-white/[0.06]">
            {filteredPreferences.map((pref) => (
              <div
                key={pref.id}
                className="px-5 py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {pref.key}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      · {pref.scope}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {pref.value}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                    {pref.updatedAt}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePreference(pref.id)}
                    aria-label={`Delete preference ${pref.key}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
