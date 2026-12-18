import { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  HARDWARE_PROFILE,
  INITIAL_ACTIVITY_LOG,
  INITIAL_APPS,
  INITIAL_BROWSER_TASKS,
  INITIAL_FILES,
  INITIAL_MEMORIES,
  INITIAL_MODELS,
  INITIAL_PERMISSIONS,
  INITIAL_PREFERENCES,
  INITIAL_QUICK_ACTIONS,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
  INITIAL_SYSTEM_RESOURCES,
  INITIAL_THREADS,
  INITIAL_VISION_REGIONS,
} from './data/mockData';
import { buildPrototypeAssistantReply, novaBridge } from './services/novaBridge';
import {
  ActivityLogEntry,
  AutomationSkill,
  BrowserAutomationTask,
  ConversationMessage,
  ConversationThread,
  DesktopApplication,
  InteractionMode,
  LocalAIModel,
  LocalAIStatus,
  ManagedFileEntry,
  MemoryRecord,
  NavSection,
  NovaSettingsState,
  PermissionPolicy,
  QuickActionCardItem,
  UserPreferenceItem,
  VoiceState,
} from './types/nova';
import { ActivityHistoryView } from './views/ActivityHistoryView';
import { AssistantView } from './views/AssistantView';
import { ComputerControlView } from './views/ComputerControlView';
import { DashboardView } from './views/DashboardView';
import { MemoryView } from './views/MemoryView';
import { ModelsView } from './views/ModelsView';
import { SettingsView } from './views/SettingsView';
import { SkillsView } from './views/SkillsView';
import { VisionView } from './views/VisionView';

const SAMPLE_VOICE_UTTERANCES = [
  'Open Visual Studio Code in my API project',
  'Search recent markdown notes in Documents',
  'Summarize the active browser tab on screen',
];

function nowShortTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [aiStatus, setAiStatus] = useState<LocalAIStatus>('online');
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('voice_text');
  const [liveTranscript, setLiveTranscript] = useState(
    'Say "Hey Nova" or click the Voice Orb to stage a local desktop command.'
  );

  const [threads, setThreads] = useState<ConversationThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0].id);

  const [apps] = useState<DesktopApplication[]>(INITIAL_APPS);
  const [files] = useState<ManagedFileEntry[]>(INITIAL_FILES);
  const [browserTasks] = useState<BrowserAutomationTask[]>(INITIAL_BROWSER_TASKS);
  const [permissions, setPermissions] = useState<PermissionPolicy[]>(INITIAL_PERMISSIONS);
  const [dryRunMode, setDryRunMode] = useState(true);

  const [screenSharingEnabled, setScreenSharingEnabled] = useState(true);

  const [memories, setMemories] = useState<MemoryRecord[]>(INITIAL_MEMORIES);
  const [preferences, setPreferences] = useState<UserPreferenceItem[]>(INITIAL_PREFERENCES);
  const [skills, setSkills] = useState<AutomationSkill[]>(INITIAL_SKILLS);
  const [models, setModels] = useState<LocalAIModel[]>(INITIAL_MODELS);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() =>
    novaBridge.isConnected ? [] : INITIAL_ACTIVITY_LOG
  );
  const [settings, setSettings] = useState<NovaSettingsState>(INITIAL_SETTINGS);
  const [desktopReady, setDesktopReady] = useState(novaBridge.isConnected);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const utteranceIndexRef = useRef(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Apply light/dark/system theme cleanly to <html>
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const mode = settings.theme.mode;
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = mode === 'dark' || (mode === 'system' && prefersDark);
      root.classList.toggle('dark', shouldBeDark);
    };
    applyTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme.mode]);

  // Simulate progressive model downloads when any model is in 'downloading' state
  useEffect(() => {
    const hasDownloading = models.some((m) => m.installState === 'downloading');
    if (!hasDownloading) return;

    const interval = window.setInterval(() => {
      setModels((prev) =>
        prev.map((m) => {
          if (m.installState !== 'downloading') return m;
          const next = Math.min(100, m.downloadProgress + 12);
          if (next >= 100) {
            return { ...m, downloadProgress: 100, installState: 'installed' };
          }
          return { ...m, downloadProgress: next };
        })
      );
    }, 450);

    return () => window.clearInterval(interval);
  }, [models]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (voiceTimerRef.current) window.clearTimeout(voiceTimerRef.current);
    };
  }, []);

  // Hydrate desktop host health + persisted activity (Electron only).
  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const connected = novaBridge.isConnected;
      setDesktopReady(connected);
      if (!connected) {
        return;
      }
      try {
        const [health, persisted] = await Promise.all([
          novaBridge.checkLocalRuntimeHealth(),
          novaBridge.listActivity(),
        ]);
        if (cancelled) return;
        setDesktopReady(health.desktopReady);
        setActivityLog(persisted);
        if (!health.localAiReady) {
          // Keep the existing Online/Offline control for dry-run routing previews,
          // but do not imply a local model is available.
          setLiveTranscript(
            'Electron host connected. Local AI, voice, and OS automation are not enabled yet — actions are dry-run only.'
          );
        }
      } catch (error) {
        console.error('Failed to hydrate NOVA desktop bridge', error);
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const pendingConfirmationsCount = useMemo(
    () => activityLog.filter((a) => a.status === 'awaiting_confirmation').length,
    [activityLog]
  );

  const activeChatModel = useMemo(
    () => models.find((m) => m.capability === 'chat' && m.isSelected),
    [models]
  );

  const handleToggleAIStatus = () => {
    setAiStatus((prev) => {
      const next = prev === 'online' ? 'offline' : 'online';
      if (next === 'offline') {
        setVoiceState('idle');
        setLiveTranscript('Local AI engine paused. Switch Online to resume voice command routing.');
        showToast('Local AI engine set to Offline');
      } else {
        setLiveTranscript('Say "Hey Nova" or click the Voice Orb to stage a local desktop command.');
        showToast('Local AI engine Online');
      }
      return next;
    });
  };

  const handleSubmitCommand = async (commandText: string, modality: 'voice' | 'text') => {
    const timestamp = nowShortTime();
    const { reply, stagedAction } = buildPrototypeAssistantReply(commandText, aiStatus === 'online');

    const userMsg: ConversationMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: commandText,
      timestamp,
      modality,
    };

    const assistantMsg: ConversationMessage = {
      id: `msg-a-${Date.now() + 1}`,
      role: 'assistant',
      content: reply,
      timestamp,
      modality: 'text',
      stagedAction,
    };

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThreadId
          ? {
              ...thread,
              updatedAt: timestamp,
              summary: commandText,
              messages: [...thread.messages, userMsg, assistantMsg],
            }
          : thread
      )
    );

    if (stagedAction) {
      const logged = await novaBridge.stageCommand({
        id: stagedAction.id,
        channel:
          stagedAction.commandType === 'app_launch'
            ? 'nova:control:launchApp'
            : stagedAction.commandType === 'file_op'
              ? 'nova:files:search'
              : 'nova:vision:inspect',
        actionTitle: stagedAction.label,
        target: stagedAction.target,
        source: modality === 'voice' ? 'Voice' : 'Text',
        requiresConfirmation: stagedAction.requiresConfirmation,
      });
      setActivityLog((prev) => [logged, ...prev.filter((item) => item.id !== logged.id)]);
      showToast(
        stagedAction.requiresConfirmation
          ? `Dry-run staged "${stagedAction.label}" — awaiting confirmation`
          : `Dry-run recorded "${stagedAction.label}"`
      );
    }

    setLiveTranscript(commandText);
  };

  const handleToggleVoice = () => {
    if (aiStatus === 'offline') {
      setLiveTranscript('Cannot activate microphone while Local AI is Offline.');
      showToast('Switch Local AI Online to use voice capture');
      return;
    }

    if (voiceState === 'listening') {
      if (voiceTimerRef.current) window.clearTimeout(voiceTimerRef.current);
      setVoiceState('idle');
      setLiveTranscript('Microphone stopped.');
      return;
    }

    const phrase =
      SAMPLE_VOICE_UTTERANCES[utteranceIndexRef.current % SAMPLE_VOICE_UTTERANCES.length];
    utteranceIndexRef.current += 1;

    setVoiceState('listening');
    setLiveTranscript('Listening... speak a desktop command');

    voiceTimerRef.current = window.setTimeout(() => {
      setLiveTranscript(phrase);
      setVoiceState('processing');

      voiceTimerRef.current = window.setTimeout(() => {
        void handleSubmitCommand(phrase, 'voice');
        setVoiceState('idle');
      }, 650);
    }, 1500);
  };

  const handleQuickAction = async (action: QuickActionCardItem) => {
    if (action.category === 'applications') {
      const entry = await novaBridge.stageCommand({
        channel: 'nova:control:launchApp',
        actionTitle: 'Quick Action: Open Visual Studio Code',
        target: action.targetPathOrUrl,
        source: 'Control',
        requiresConfirmation: true,
      });
      setActivityLog((prev) => [entry, ...prev]);
      showToast('Staged VS Code launch for confirmation');
      setActiveSection('control');
    } else if (action.category === 'files') {
      const entry = await novaBridge.stageCommand({
        channel: 'nova:files:indexQuery',
        actionTitle: 'Quick Action: Open Local File Search',
        target: action.targetPathOrUrl,
        source: 'Control',
        requiresConfirmation: false,
      });
      setActivityLog((prev) => [entry, ...prev]);
      showToast('Opened Scoped File Explorer');
      setActiveSection('control');
    } else {
      const entry = await novaBridge.stageCommand({
        channel: 'nova:browser:bridge',
        actionTitle: 'Quick Action: Inspect Browser Bridge',
        target: action.targetPathOrUrl,
        source: 'Control',
        requiresConfirmation: false,
      });
      setActivityLog((prev) => [entry, ...prev]);
      showToast('Browser automation workflows ready');
      setActiveSection('control');
    }
  };

  const handleCreateThread = () => {
    const newThread: ConversationThread = {
      id: `thread-${Date.now()}`,
      title: `New Session · ${nowShortTime()}`,
      updatedAt: nowShortTime(),
      summary: 'Awaiting voice or text command',
      messages: [],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleResolveConfirmation = async (entryId: string, approved: boolean) => {
    const { status } = await novaBridge.resolveConfirmation(entryId, approved);
    setActivityLog((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, status } : item))
    );
    setThreads((prev) =>
      prev.map((thread) => ({
        ...thread,
        messages: thread.messages.map((msg) =>
          msg.stagedAction && msg.stagedAction.id === entryId
            ? {
                ...msg,
                stagedAction: {
                  ...msg.stagedAction,
                  status,
                },
              }
            : msg
        ),
      }))
    );
    showToast(
      approved
        ? 'Approved in dry-run mode (no OS action executed)'
        : 'Action rejected (no OS action executed)'
    );
  };

  const handleStageAppLaunch = async (app: DesktopApplication) => {
    const entry = await novaBridge.stageCommand({
      channel: 'nova:control:launchApp',
      actionTitle: `Launch ${app.name}`,
      target: app.executablePath,
      source: 'Control',
      requiresConfirmation: dryRunMode,
    });
    setActivityLog((prev) => [entry, ...prev]);
    showToast(
      dryRunMode
        ? `Staged launch for ${app.name} (awaiting confirmation)`
        : `Previewed launch for ${app.name}`
    );
  };

  const handleStageFileAction = async (file: ManagedFileEntry, op: 'Reveal' | 'Inspect') => {
    const entry = await novaBridge.stageCommand({
      channel: `nova:files:${op.toLowerCase()}`,
      actionTitle: `${op} ${file.name}`,
      target: file.path,
      source: 'Control',
      requiresConfirmation: op === 'Reveal' && dryRunMode,
    });
    setActivityLog((prev) => [entry, ...prev]);
    showToast(`Staged ${op} for ${file.name}`);
  };

  const handleStageBrowserTask = async (task: BrowserAutomationTask) => {
    const entry = await novaBridge.stageCommand({
      channel: 'nova:browser:runTask',
      actionTitle: `Browser: ${task.name}`,
      target: task.targetDomain,
      source: 'Control',
      requiresConfirmation: task.requiresConfirmation,
    });
    setActivityLog((prev) => [entry, ...prev]);
    showToast(`Staged browser task "${task.name}"`);
  };

  const handleTogglePermission = (id: PermissionPolicy['id']) => {
    setPermissions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, granted: !p.granted } : p))
    );
  };

  const handleToggleConfirmationPolicy = (id: PermissionPolicy['id']) => {
    setPermissions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, requireConfirmation: !p.requireConfirmation } : p))
    );
  };

  const handleAskAboutScreen = async (question: string) => {
    setActiveSection('assistant');
    await handleSubmitCommand(`Vision context query: ${question}`, 'text');
  };

  const handleCreateSkill = (skill: Omit<AutomationSkill, 'id' | 'lastTriggered'>) => {
    const newSkill: AutomationSkill = {
      ...skill,
      id: `skill-${Date.now()}`,
    };
    setSkills((prev) => [newSkill, ...prev]);
    showToast(`Created custom skill "${skill.name}"`);
  };

  const handleRunSkillPreview = async (skill: AutomationSkill) => {
    const entry = await novaBridge.stageCommand({
      channel: 'nova:skills:execute',
      actionTitle: `Run Skill: ${skill.name}`,
      target: `${skill.steps.length} steps · "${skill.triggerPhrase}"`,
      source: 'Skill',
      requiresConfirmation: skill.requiresConfirmation,
    });
    setActivityLog((prev) => [entry, ...prev]);
    setSkills((prev) =>
      prev.map((s) => (s.id === skill.id ? { ...s, lastTriggered: nowShortTime() } : s))
    );
    showToast(`Staged skill "${skill.name}"`);
  };

  const handleSelectModel = (modelId: string) => {
    const target = models.find((m) => m.id === modelId);
    if (!target || target.installState !== 'installed') return;
    setModels((prev) =>
      prev.map((m) =>
        m.capability === target.capability
          ? { ...m, isSelected: m.id === modelId }
          : m
      )
    );
    showToast(`Active ${target.capability.toUpperCase()} model set to ${target.name}`);
  };

  const handleStartDownload = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId ? { ...m, installState: 'downloading', downloadProgress: 8 } : m
      )
    );
  };

  const handleCancelDownload = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId ? { ...m, installState: 'available', downloadProgress: 0 } : m
      )
    );
  };

  const handleUninstallModel = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId
          ? { ...m, installState: 'available', downloadProgress: 0, isSelected: false }
          : m
      )
    );
    showToast('Removed model weights from local cache list');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-slate-900 dark:bg-[#0B0D11] dark:text-[#EDF0F7]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        aiStatus={aiStatus}
        pendingConfirmationsCount={pendingConfirmationsCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          aiStatus={aiStatus}
          onToggleAIStatus={handleToggleAIStatus}
          voiceState={voiceState}
          onToggleVoice={handleToggleVoice}
          pendingCount={pendingConfirmationsCount}
          onOpenActivity={() => setActiveSection('activity')}
          isElectronConnected={desktopReady || novaBridge.isConnected}
        />

        <main className="flex-1 overflow-y-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              userName={settings.general.displayName}
              aiStatus={aiStatus}
              voiceState={voiceState}
              liveTranscript={liveTranscript}
              activeChatModel={activeChatModel}
              accentPalette={settings.theme.accentPalette}
              resources={INITIAL_SYSTEM_RESOURCES}
              quickActions={INITIAL_QUICK_ACTIONS}
              threads={threads}
              recentActivity={activityLog}
              onToggleVoice={handleToggleVoice}
              onSubmitCommand={(cmd, mod) => {
                void handleSubmitCommand(cmd, mod);
              }}
              onQuickAction={(qa) => {
                void handleQuickAction(qa);
              }}
              onSelectThread={(id) => setActiveThreadId(id)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'assistant' && (
            <AssistantView
              aiStatus={aiStatus}
              voiceState={voiceState}
              liveTranscript={liveTranscript}
              interactionMode={interactionMode}
              onChangeInteractionMode={setInteractionMode}
              accentPalette={settings.theme.accentPalette}
              threads={threads}
              activeThreadId={activeThreadId}
              onSelectThread={setActiveThreadId}
              onCreateThread={handleCreateThread}
              onToggleVoice={handleToggleVoice}
              onSendMessage={(content, mod) => {
                void handleSubmitCommand(content, mod);
              }}
              onConfirmStagedAction={(id, approved) => {
                void handleResolveConfirmation(id, approved);
              }}
            />
          )}

          {activeSection === 'control' && (
            <ComputerControlView
              apps={apps}
              files={files}
              browserTasks={browserTasks}
              permissions={permissions}
              dryRunMode={dryRunMode}
              onToggleDryRun={() => setDryRunMode((v) => !v)}
              onStageAppLaunch={(app) => {
                void handleStageAppLaunch(app);
              }}
              onStageFileAction={(file, op) => {
                void handleStageFileAction(file, op);
              }}
              onStageBrowserTask={(task) => {
                void handleStageBrowserTask(task);
              }}
              onTogglePermission={handleTogglePermission}
              onToggleConfirmationPolicy={handleToggleConfirmationPolicy}
            />
          )}

          {activeSection === 'vision' && (
            <VisionView
              regions={INITIAL_VISION_REGIONS}
              screenSharingEnabled={screenSharingEnabled}
              onToggleScreenSharing={() => setScreenSharingEnabled((v) => !v)}
              onAskAboutScreen={(q) => {
                void handleAskAboutScreen(q);
              }}
            />
          )}

          {activeSection === 'memory' && (
            <MemoryView
              memories={memories}
              preferences={preferences}
              onDeleteMemory={(id) => {
                setMemories((prev) => prev.filter((m) => m.id !== id));
                showToast('Memory entry deleted');
              }}
              onClearMemories={() => {
                setMemories([]);
                showToast('Cleared conversation memory records');
              }}
              onAddPreference={(pref) => {
                setPreferences((prev) => [
                  {
                    ...pref,
                    id: `pref-${Date.now()}`,
                    updatedAt: 'Just now',
                  },
                  ...prev,
                ]);
                showToast(`Saved preference "${pref.key}"`);
              }}
              onDeletePreference={(id) => {
                setPreferences((prev) => prev.filter((p) => p.id !== id));
                showToast('Preference removed');
              }}
            />
          )}

          {activeSection === 'skills' && (
            <SkillsView
              skills={skills}
              onToggleSkill={(id) =>
                setSkills((prev) =>
                  prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
                )
              }
              onCreateSkill={handleCreateSkill}
              onRunSkillPreview={(skill) => {
                void handleRunSkillPreview(skill);
              }}
            />
          )}

          {activeSection === 'models' && (
            <ModelsView
              hardware={HARDWARE_PROFILE}
              models={models}
              onSelectModel={handleSelectModel}
              onStartDownload={handleStartDownload}
              onCancelDownload={handleCancelDownload}
              onUninstallModel={handleUninstallModel}
            />
          )}

          {activeSection === 'activity' && (
            <ActivityHistoryView
              entries={activityLog}
              onResolveConfirmation={(id, approved) => {
                void handleResolveConfirmation(id, approved);
              }}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              onResetDefaults={() => {
                setSettings(INITIAL_SETTINGS);
                showToast('Settings restored to defaults');
              }}
            />
          )}
        </main>
      </div>

      {/* Subtle Transient Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161B25] text-xs font-medium text-slate-900 dark:text-slate-100 shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
