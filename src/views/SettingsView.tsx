import React, { useState } from 'react';
import {
  Cpu,
  Mic,
  Palette,
  Power,
  Shield,
  Sliders,
} from 'lucide-react';
import { NovaSettingsState } from '../types/nova';

interface SettingsViewProps {
  settings: NovaSettingsState;
  onUpdateSettings: (next: NovaSettingsState) => void;
  onResetDefaults: () => void;
}

type SettingsCategory = 'general' | 'voice' | 'localAI' | 'privacy' | 'startup' | 'theme';

const CATEGORIES: Array<{
  id: SettingsCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'voice', label: 'Voice & Wake Word', icon: Mic },
  { id: 'localAI', label: 'Local AI', icon: Cpu },
  { id: 'privacy', label: 'Privacy & Permissions', icon: Shield },
  { id: 'startup', label: 'Startup Behavior', icon: Power },
  { id: 'theme', label: 'Theme', icon: Palette },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetDefaults,
}) => {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('general');

  const updateGroup = <K extends keyof NovaSettingsState>(
    group: K,
    patch: Partial<NovaSettingsState[K]>
  ) => {
    onUpdateSettings({
      ...settings,
      [group]: {
        ...settings[group],
        ...patch,
      },
    });
  };

  const renderToggle = (checked: boolean, onChange: (v: boolean) => void, label: string) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
        checked
          ? 'bg-cyan-500 border-cyan-400'
          : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/10'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  return (
    <div className="max-w-[1160px] mx-auto px-6 py-7">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Category Navigation */}
        <aside className="md:col-span-4 lg:col-span-3 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] p-2 space-y-1">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-slate-200 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={onResetDefaults}
              className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
            >
              Reset Defaults
            </button>
          </div>
        </aside>

        {/* Active Settings Form */}
        <section className="md:col-span-8 lg:col-span-9 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] p-6 space-y-6">
          {activeCategory === 'general' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  General Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Personalize your NOVA desktop profile and default workspace root.
                </p>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={settings.general.displayName}
                      onChange={(e) => updateGroup('general', { displayName: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Interface Language
                    </label>
                    <select
                      value={settings.general.language}
                      onChange={(e) => updateGroup('general', { language: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option>English (US)</option>
                      <option>English (UK)</option>
                      <option>German</option>
                      <option>Japanese</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Default Workspace Directory
                  </label>
                  <input
                    type="text"
                    value={settings.general.workspaceDirectory}
                    onChange={(e) => updateGroup('general', { workspaceDirectory: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
                  />
                </div>
              </div>
            </>
          )}

          {activeCategory === 'voice' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Voice & Wake Word
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Configure offline wake-word detection, microphone input, and local speech synthesis.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Hands-Free Wake Word
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Listen locally for wake phrase without streaming audio.
                    </div>
                  </div>
                  {renderToggle(
                    settings.voice.wakeWordEnabled,
                    (v) => updateGroup('voice', { wakeWordEnabled: v }),
                    'Hands-Free Wake Word'
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Wake Phrase
                    </label>
                    <input
                      type="text"
                      value={settings.voice.wakePhrase}
                      onChange={(e) => updateGroup('voice', { wakePhrase: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Microphone Input Device
                    </label>
                    <select
                      value={settings.voice.inputDevice}
                      onChange={(e) => updateGroup('voice', { inputDevice: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option>System Default Microphone</option>
                      <option>Built-in Studio Array</option>
                      <option>External USB Condenser</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Wake Word Sensitivity
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {settings.voice.sensitivity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={95}
                    value={settings.voice.sensitivity}
                    onChange={(e) => updateGroup('voice', { sensitivity: Number(e.target.value) })}
                    className="w-full accent-cyan-500"
                  />
                </div>
              </div>
            </>
          )}

          {activeCategory === 'localAI' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Local AI Configuration
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Runtime backend, context memory window, and GPU layer allocation.
                </p>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Inference Runtime
                    </label>
                    <select
                      value={settings.localAI.runtimeBackend}
                      onChange={(e) =>
                        updateGroup('localAI', {
                          runtimeBackend: e.target.value as NovaSettingsState['localAI']['runtimeBackend'],
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="llama.cpp">llama.cpp (Embedded Native)</option>
                      <option value="Ollama">Ollama Local Daemon</option>
                      <option value="MLX">Apple MLX Runtime</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Context Window Size
                    </label>
                    <select
                      value={settings.localAI.contextWindow}
                      onChange={(e) =>
                        updateGroup('localAI', { contextWindow: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value={4096}>4,096 tokens</option>
                      <option value={8192}>8,192 tokens</option>
                      <option value={16384}>16,384 tokens</option>
                      <option value={32768}>32,768 tokens</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      GPU Offload Layers
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {settings.localAI.gpuOffloadLayers} layers
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={settings.localAI.gpuOffloadLayers}
                    onChange={(e) =>
                      updateGroup('localAI', { gpuOffloadLayers: Number(e.target.value) })
                    }
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Token Streaming
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Stream assistant tokens incrementally as they are decoded.
                    </div>
                  </div>
                  {renderToggle(
                    settings.localAI.streamTokens,
                    (v) => updateGroup('localAI', { streamTokens: v }),
                    'Token Streaming'
                  )}
                </div>
              </div>
            </>
          )}

          {activeCategory === 'privacy' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Privacy & Permissions
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Strict air-gapped guarantees and OS execution confirmation defaults.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      100% Air-Gapped Inference
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Block all outbound network calls from AI reasoning and voice pipelines.
                    </div>
                  </div>
                  {renderToggle(
                    settings.privacy.airGappedMode,
                    (v) => updateGroup('privacy', { airGappedMode: v }),
                    '100% Air-Gapped Inference'
                  )}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Redact Sensitive Paths & Secrets
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Mask .env files, SSH keys, and password fields before Vision OCR.
                    </div>
                  </div>
                  {renderToggle(
                    settings.privacy.redactSensitivePaths,
                    (v) => updateGroup('privacy', { redactSensitivePaths: v }),
                    'Redact Sensitive Paths'
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Action Confirmation Policy
                  </label>
                  <select
                    value={settings.privacy.confirmationLevel}
                    onChange={(e) =>
                      updateGroup('privacy', {
                        confirmationLevel: e.target.value as NovaSettingsState['privacy']['confirmationLevel'],
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="always_system">Confirm all computer control & shell actions</option>
                    <option value="destructive_only">Confirm only file writes & destructive commands</option>
                    <option value="manual_all">Require manual approval for every action</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {activeCategory === 'startup' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Startup Behavior
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Control how NOVA launches with your desktop session and binds global shortcuts.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Launch at Login
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Start NOVA background Electron process automatically when signing in.
                    </div>
                  </div>
                  {renderToggle(
                    settings.startup.launchAtLogin,
                    (v) => updateGroup('startup', { launchAtLogin: v }),
                    'Launch at Login'
                  )}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Start Minimized to Tray / Menu Bar
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Keep window hidden until summoned by voice or global hotkey.
                    </div>
                  </div>
                  {renderToggle(
                    settings.startup.startMinimizedToTray,
                    (v) => updateGroup('startup', { startMinimizedToTray: v }),
                    'Start Minimized to Tray'
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Global Summon Shortcut
                  </label>
                  <input
                    type="text"
                    value={settings.startup.registerGlobalHotkey}
                    onChange={(e) =>
                      updateGroup('startup', { registerGlobalHotkey: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/60"
                  />
                </div>
              </div>
            </>
          )}

          {activeCategory === 'theme' && (
            <>
              <div className="border-b border-slate-200 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Theme Settings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Switch interface appearance and Voice Orb accent spectrum.
                </p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Appearance Mode
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['dark', 'light', 'system'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateGroup('theme', { mode })}
                        className={`px-4 py-2.5 rounded-lg border text-xs font-medium capitalize transition-colors ${
                          settings.theme.mode === mode
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Voice Orb Accent Spectrum
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { id: 'cyan-violet', label: 'Cyan / Violet' },
                        { id: 'pure-cyan', label: 'Cyan / Azure' },
                        { id: 'indigo-blue', label: 'Indigo / Violet' },
                      ] as const
                    ).map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => updateGroup('theme', { accentPalette: pal.id })}
                        className={`px-4 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                          settings.theme.accentPalette === pal.id
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        {pal.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
