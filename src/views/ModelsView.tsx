import React, { useState } from 'react';
import { Check, Cpu, Download, HardDrive, Pause, Trash2 } from 'lucide-react';
import { HardwareProfile, LocalAIModel, ModelCapability } from '../types/nova';

interface ModelsViewProps {
  hardware: HardwareProfile;
  models: LocalAIModel[];
  onSelectModel: (modelId: string) => void;
  onStartDownload: (modelId: string) => void;
  onCancelDownload: (modelId: string) => void;
  onUninstallModel: (modelId: string) => void;
}

const CAPABILITY_LABELS: Record<'all' | ModelCapability, string> = {
  all: 'All Capabilities',
  chat: 'Chat & Reasoning',
  vision: 'Screen Vision',
  stt: 'Speech-to-Text',
  tts: 'Text-to-Speech',
};

export const ModelsView: React.FC<ModelsViewProps> = ({
  hardware,
  models,
  onSelectModel,
  onStartDownload,
  onCancelDownload,
  onUninstallModel,
}) => {
  const [capabilityFilter, setCapabilityFilter] = useState<'all' | ModelCapability>('all');

  const installedStorageGb = models
    .filter((m) => m.installState === 'installed')
    .reduce((acc, m) => acc + m.storageSizeGb, 0);

  const filteredModels = models.filter(
    (m) => capabilityFilter === 'all' || m.capability === capabilityFilter
  );

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-7">
      {/* Hardware Compatibility Profile */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-cyan-500" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Hardware Compatibility Profile
            </h2>
          </div>
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {hardware.recommendedTier}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">System Processor</div>
            <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">{hardware.cpu}</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Unified / System RAM</div>
            <div className="mt-1 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
              {hardware.totalRamGb} GB
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">GPU Acceleration</div>
            <div className="mt-1 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
              {hardware.gpuName}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Model Cache Footprint</div>
            <div className="mt-1 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
              {installedStorageGb.toFixed(1)} GB used · {hardware.freeStorageGb} GB free
            </div>
          </div>
        </div>
      </section>

      {/* Capability Filter Tabs */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#141821] border border-slate-200 dark:border-white/[0.07]">
          {(['all', 'chat', 'vision', 'stt', 'tts'] as const).map((cap) => (
            <button
              key={cap}
              type="button"
              onClick={() => setCapabilityFilter(cap)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                capabilityFilter === cap
                  ? 'bg-white dark:bg-[#212736] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {CAPABILITY_LABELS[cap]}
            </button>
          ))}
        </div>
      </section>

      {/* Local Models List */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] divide-y divide-slate-200 dark:divide-white/[0.06]">
        {filteredModels.map((model) => {
          const compatColor =
            model.compatibility === 'optimal'
              ? 'text-emerald-600 dark:text-emerald-400'
              : model.compatibility === 'compatible'
                ? 'text-cyan-600 dark:text-cyan-400'
                : 'text-amber-600 dark:text-amber-400';

          const compatLabel =
            model.compatibility === 'optimal'
              ? 'Optimal Fit'
              : model.compatibility === 'compatible'
                ? 'Compatible'
                : 'Heavy Memory Load';

          return (
            <div
              key={model.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {model.name}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    · {model.family}
                  </span>
                  <span className={`text-xs font-medium ${compatColor}`}>
                    · {compatLabel}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
                  {model.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-1">
                  <span>{model.parameterSize} params</span>
                  <span aria-hidden="true">·</span>
                  <span>Quant {model.quantization}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <HardDrive className="w-3 h-3" />
                    {model.storageSizeGb.toFixed(1)} GB disk
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{model.ramRequiredGb.toFixed(1)} GB RAM est.</span>
                </div>

                {/* Download progress bar when downloading */}
                {model.installState === 'downloading' && (
                  <div className="pt-2 max-w-md space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                      <span>Downloading weights to local cache...</span>
                      <span>{model.downloadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                      <div
                        style={{ width: `${model.downloadProgress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-[width] duration-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2.5 shrink-0">
                {model.installState === 'installed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectModel(model.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        model.isSelected
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14]'
                      }`}
                    >
                      {model.isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{model.isSelected ? 'Active Model' : 'Set Active'}</span>
                    </button>

                    {!model.isSelected && (
                      <button
                        type="button"
                        onClick={() => onUninstallModel(model.id)}
                        aria-label={`Remove ${model.name}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 hover:text-rose-500 hover:border-rose-500/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}

                {model.installState === 'downloading' && (
                  <button
                    type="button"
                    onClick={() => onCancelDownload(model.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                )}

                {model.installState === 'available' && (
                  <button
                    type="button"
                    onClick={() => onStartDownload(model.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/15 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download ({model.storageSizeGb.toFixed(1)} GB)</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
