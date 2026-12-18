import React, { useState } from 'react';
import {
  AppWindow,
  Folder,
  FileCode2,
  FileText,
  Archive,
  Globe,
  Keyboard,
  MousePointer,
  Play,
  Search,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  BrowserAutomationTask,
  DesktopApplication,
  ManagedFileEntry,
  PermissionPolicy,
} from '../types/nova';

interface ComputerControlViewProps {
  apps: DesktopApplication[];
  files: ManagedFileEntry[];
  browserTasks: BrowserAutomationTask[];
  permissions: PermissionPolicy[];
  dryRunMode: boolean;
  onToggleDryRun: () => void;
  onStageAppLaunch: (app: DesktopApplication) => void;
  onStageFileAction: (file: ManagedFileEntry, op: 'Reveal' | 'Inspect') => void;
  onStageBrowserTask: (task: BrowserAutomationTask) => void;
  onTogglePermission: (id: PermissionPolicy['id']) => void;
  onToggleConfirmationPolicy: (id: PermissionPolicy['id']) => void;
}

export const ComputerControlView: React.FC<ComputerControlViewProps> = ({
  apps,
  files,
  browserTasks,
  permissions,
  dryRunMode,
  onToggleDryRun,
  onStageAppLaunch,
  onStageFileAction,
  onStageBrowserTask,
  onTogglePermission,
  onToggleConfirmationPolicy,
}) => {
  const [appQuery, setAppQuery] = useState('');
  const [fileQuery, setFileQuery] = useState('');
  const [inputMonitorActive, setInputMonitorActive] = useState(false);

  const filteredApps = apps.filter(
    (a) =>
      a.name.toLowerCase().includes(appQuery.toLowerCase()) ||
      a.category.toLowerCase().includes(appQuery.toLowerCase())
  );

  const filteredFiles = files.filter(
    (f) =>
      f.name.toLowerCase().includes(fileQuery.toLowerCase()) ||
      f.path.toLowerCase().includes(fileQuery.toLowerCase())
  );

  const getFileIcon = (kind: ManagedFileEntry['kind']) => {
    switch (kind) {
      case 'folder':
        return Folder;
      case 'code':
        return FileCode2;
      case 'archive':
        return Archive;
      default:
        return FileText;
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-8">
      {/* Architecture & Safety Notice */}
      <section className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Electron IPC Action Staging
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Actions triggered here stage commands into the Activity queue for preview. Host OS execution activates once connected to the Electron & Node.js runtime.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDryRun}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            dryRunMode
              ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
          }`}
        >
          {dryRunMode ? 'Dry-Run Staging: Enabled' : 'Dry-Run Staging: Disabled'}
        </button>
      </section>

      {/* Top Grid: Application Launching + File Management */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Application Launching */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <AppWindow className="w-4 h-4 text-cyan-500" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Application Launching
              </h3>
            </div>
            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={appQuery}
                onChange={(e) => setAppQuery(e.target.value)}
                placeholder="Filter apps..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0C0F14] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {app.name}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      · {app.category}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {app.executablePath}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStageAppLaunch(app)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0"
                >
                  Stage Launch
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* File Management */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Folder className="w-4 h-4 text-violet-400" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Scoped File Management
              </h3>
            </div>
            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={fileQuery}
                onChange={(e) => setFileQuery(e.target.value)}
                placeholder="Search paths..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0C0F14] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {filteredFiles.map((file) => {
              const Icon = getFileIcon(file.kind);
              return (
                <div
                  key={file.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {file.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {file.path} · {file.size}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onStageFileAction(file, 'Inspect')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => onStageFileAction(file, 'Reveal')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap"
                    >
                      Reveal
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Browser Automation & Input Control Status */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Browser Automation (2 cols) */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B]">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Browser Automation Workflows
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              WebSocket Extension Bridge
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {browserTasks.map((task) => (
              <div
                key={task.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {task.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      · {task.targetDomain}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {task.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStageBrowserTask(task)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Stage Task</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Mouse & Keyboard Automation Status */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Mouse & Keyboard Control
              </h3>
              <button
                type="button"
                onClick={() => setInputMonitorActive((v) => !v)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  inputMonitorActive
                    ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400'
                }`}
              >
                {inputMonitorActive ? 'Armed' : 'Standby'}
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-white/[0.06]">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <MousePointer className="w-3.5 h-3.5" />
                  Pointer Dispatch
                </span>
                <span className="font-mono text-slate-900 dark:text-slate-200">
                  {inputMonitorActive ? 'Confirmation Gated' : 'Idle'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-white/[0.06]">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Keyboard className="w-3.5 h-3.5" />
                  Keystroke Injection
                </span>
                <span className="font-mono text-slate-900 dark:text-slate-200">
                  {inputMonitorActive ? 'Protected Fields Masked' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-slate-600 dark:text-slate-400">Emergency Abort</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  Cmd + Shift + Esc
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Input synthesis requires Accessibility permission and stops immediately whenever the abort chord is pressed.
          </p>
        </div>
      </section>

      {/* Permission & Confirmation Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#11141B] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Permissions & Confirmation Gates
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Control which host OS capabilities NOVA may request and whether explicit approval is mandatory.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
          {permissions.map((perm) => (
            <div
              key={perm.id}
              className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                {perm.granted ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {perm.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {perm.scopeDescription}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleConfirmationPolicy(perm.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    perm.requireConfirmation
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {perm.requireConfirmation ? 'Confirm Every Action' : 'Auto-Allow'}
                </button>

                <button
                  type="button"
                  onClick={() => onTogglePermission(perm.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    perm.granted
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                  }`}
                >
                  {perm.granted ? 'Granted' : 'Revoked'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
