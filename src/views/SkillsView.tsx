import React, { useState } from 'react';
import { Play, Plus, Search, Sparkles, X } from 'lucide-react';
import { AutomationSkill } from '../types/nova';

interface SkillsViewProps {
  skills: AutomationSkill[];
  onToggleSkill: (id: string) => void;
  onCreateSkill: (skill: Omit<AutomationSkill, 'id' | 'lastTriggered'>) => void;
  onRunSkillPreview: (skill: AutomationSkill) => void;
}

export const SkillsView: React.FC<SkillsViewProps> = ({
  skills,
  onToggleSkill,
  onCreateSkill,
  onRunSkillPreview,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AutomationSkill['category']>('All');
  const [isCreating, setIsCreating] = useState(false);

  const [name, setName] = useState('');
  const [triggerPhrase, setTriggerPhrase] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AutomationSkill['category']>('Custom');
  const [requiresConfirmation, setRequiresConfirmation] = useState(true);
  const [stepsText, setStepsText] = useState('');

  const filteredSkills = skills.filter((skill) => {
    const matchesCat = categoryFilter === 'All' || skill.category === categoryFilter;
    const matchesQuery =
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.triggerPhrase.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !triggerPhrase.trim()) return;
    const parsedSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onCreateSkill({
      name: name.trim(),
      triggerPhrase: triggerPhrase.trim(),
      description: description.trim() || 'Custom voice-activated desktop automation workflow.',
      category,
      enabled: true,
      requiresConfirmation,
      steps:
        parsedSteps.length > 0
          ? parsedSteps
          : ['Parse trigger parameters', 'Dispatch staged action via Electron IPC'],
    });

    setName('');
    setTriggerPhrase('');
    setDescription('');
    setStepsText('');
    setIsCreating(false);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-6">
      {/* Toolbar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.07] pb-5">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141821] border border-slate-200 dark:border-white/[0.07] self-start">
          {(['All', 'System', 'Files', 'Browser', 'Custom'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-[#212736] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or triggers..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11141B] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsCreating((v) => !v)}
            className="h-9 px-4 rounded-lg bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-400 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {isCreating ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isCreating ? 'Close Builder' : 'Create Custom Skill'}</span>
          </button>
        </div>
      </section>

      {/* Custom Skill Creation Panel */}
      {isCreating && (
        <section className="p-6 rounded-xl border border-cyan-500/35 bg-white dark:bg-[#11141B] space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-500" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              New Custom Automation Skill
            </h2>
          </div>

          <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Skill Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Morning Standup Prep"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Voice Trigger Phrase
              </label>
              <input
                type="text"
                required
                value={triggerPhrase}
                onChange={(e) => setTriggerPhrase(e.target.value)}
                placeholder='e.g. "Prepare my standup notes"'
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what this workflow stages..."
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AutomationSkill['category'])}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="Custom">Custom</option>
                  <option value="System">System</option>
                  <option value="Files">Files</option>
                  <option value="Browser">Browser</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Confirmation Gate
                </label>
                <button
                  type="button"
                  onClick={() => setRequiresConfirmation((v) => !v)}
                  className={`w-full h-10 px-3 rounded-lg border text-xs font-medium transition-colors ${
                    requiresConfirmation
                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {requiresConfirmation ? 'Confirm Before Run' : 'Direct Stage'}
                </button>
              </div>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Action Steps (one per line)
              </label>
              <textarea
                rows={3}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder={'Check git log from the last 24 hours\nOpen Obsidian daily note\nSummarize pending PRs'}
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
              >
                Save Custom Skill
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Skills Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredSkills.map((skill) => (
          <div
            key={skill.id}
            className="p-5 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">
                      {skill.name}
                    </h3>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      · {skill.category}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-mono text-cyan-600 dark:text-cyan-400">
                    Voice trigger: &ldquo;{skill.triggerPhrase}&rdquo;
                  </div>
                </div>

                {/* Enable / Disable Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={skill.enabled}
                  aria-label={`Toggle ${skill.name}`}
                  onClick={() => onToggleSkill(skill.id)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                    skill.enabled
                      ? 'bg-cyan-500 border-cyan-400'
                      : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/10'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      skill.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {skill.description}
              </p>

              <ol className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                {skill.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
                      0{index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-white/[0.06]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {skill.requiresConfirmation ? 'Requires confirmation' : 'Direct execution'}
                {skill.lastTriggered ? ` · Last run ${skill.lastTriggered}` : ''}
              </div>

              <button
                type="button"
                disabled={!skill.enabled}
                onClick={() => onRunSkillPreview(skill)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Stage Skill</span>
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
