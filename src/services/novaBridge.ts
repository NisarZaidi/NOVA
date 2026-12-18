import { ActivityLogEntry, StagedActionPreview } from '../types/nova';

/**
 * Electron / Node.js IPC Bridge Interface
 * ---------------------------------------------------------------------------
 * Separates React UI state from host desktop execution.
 * When packaged inside Electron, `window.novaIPC` is injected via preload.ts
 * using contextBridge.exposeInMainWorld('novaIPC', ...).
 * In browser prototype mode, PrototypeLocalBridge simulates IPC staging
 * honestly without claiming real OS-level automation is occurring.
 */
export interface ElectronIpcAdapter {
  isConnected: boolean;
  runtimeName: string;
  stageCommand: (payload: {
    channel: string;
    actionTitle: string;
    target: string;
    source: ActivityLogEntry['source'];
    requiresConfirmation: boolean;
  }) => Promise<ActivityLogEntry>;
  resolveConfirmation: (entryId: string, approved: boolean) => Promise<{ status: 'completed' | 'failed' }>;
  checkLocalRuntimeHealth: () => Promise<{ online: boolean; bridgeMode: 'electron-ipc' | 'browser-prototype' }>;
}

declare global {
  interface Window {
    novaIPC?: {
      invoke: (channel: string, payload?: unknown) => Promise<unknown>;
      platform?: string;
    };
  }
}

function formatCurrentTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

class PrototypeDesktopBridge implements ElectronIpcAdapter {
  public get isConnected(): boolean {
    return typeof window !== 'undefined' && Boolean(window.novaIPC);
  }

  public get runtimeName(): string {
    return this.isConnected ? 'Electron IPC Connected' : 'Browser UI Prototype (IPC Ready)';
  }

  public async stageCommand(payload: {
    channel: string;
    actionTitle: string;
    target: string;
    source: ActivityLogEntry['source'];
    requiresConfirmation: boolean;
  }): Promise<ActivityLogEntry> {
    if (typeof window !== 'undefined' && window.novaIPC) {
      await window.novaIPC.invoke(payload.channel, { target: payload.target });
    }

    const status = payload.requiresConfirmation ? 'awaiting_confirmation' : 'completed';

    return {
      id: `act-${Date.now()}`,
      timestamp: formatCurrentTime(),
      actionTitle: payload.actionTitle,
      target: payload.target,
      source: payload.source,
      status,
      details: payload.requiresConfirmation
        ? `Staged on ${payload.channel}. Review and confirm before host execution.`
        : `Preview action logged on ${payload.channel} (connect Electron preload bridge for OS execution).`,
      ipcChannel: payload.channel,
      requiresConfirmation: payload.requiresConfirmation,
    };
  }

  public async resolveConfirmation(entryId: string, approved: boolean): Promise<{ status: 'completed' | 'failed' }> {
    if (typeof window !== 'undefined' && window.novaIPC) {
      await window.novaIPC.invoke('nova:activity:resolve', { entryId, approved });
    }
    return { status: approved ? 'completed' : 'failed' };
  }

  public async checkLocalRuntimeHealth(): Promise<{ online: boolean; bridgeMode: 'electron-ipc' | 'browser-prototype' }> {
    return {
      online: true,
      bridgeMode: this.isConnected ? 'electron-ipc' : 'browser-prototype',
    };
  }
}

export const novaBridge: ElectronIpcAdapter = new PrototypeDesktopBridge();

/**
 * Generates an honest, deterministic prototype response for UI interaction
 * without claiming live LLM inference or actual OS execution.
 */
export function buildPrototypeAssistantReply(
  userText: string,
  isOnline: boolean
): { reply: string; stagedAction?: StagedActionPreview } {
  if (!isOnline) {
    return {
      reply:
        'Local AI engine is currently Offline. Switch status to Online in the top bar or AI Models view to preview local command routing.',
    };
  }

  const lower = userText.toLowerCase();

  if (lower.includes('open') || lower.includes('launch') || lower.includes('code') || lower.includes('terminal')) {
    const appTarget = lower.includes('terminal')
      ? '/System/Applications/Utilities/Terminal.app'
      : lower.includes('browser') || lower.includes('firefox')
        ? '/Applications/Firefox Developer Edition.app'
        : '/Applications/Visual Studio Code.app';

    const label = lower.includes('terminal')
      ? 'Launch Terminal'
      : lower.includes('browser') || lower.includes('firefox')
        ? 'Launch Firefox Developer'
        : 'Launch Visual Studio Code';

    return {
      reply: `Prototype UI staged a desktop launch intent for "${label}". Because this is running in browser preview mode, no host process was started — confirm below to test the approval workflow.`,
      stagedAction: {
        id: `act-${Date.now()}`,
        label,
        commandType: 'app_launch',
        target: appTarget,
        requiresConfirmation: true,
        status: 'awaiting_confirmation',
      },
    };
  }

  if (lower.includes('file') || lower.includes('download') || lower.includes('search') || lower.includes('find')) {
    return {
      reply:
        'Prepared a scoped local file index query across ~/Projects and ~/Documents. Connect the Node.js filesystem worker in Electron to run live glob & ripgrep searches.',
      stagedAction: {
        id: `act-${Date.now()}`,
        label: 'Search Local Workspace Files',
        commandType: 'file_op',
        target: '~/Projects · ~/Documents',
        requiresConfirmation: false,
        status: 'completed',
      },
    };
  }

  if (lower.includes('screen') || lower.includes('vision') || lower.includes('tab') || lower.includes('browser')) {
    return {
      reply:
        'Staged a Vision & Browser inspection preview. Open the Vision tab to inspect detected screen regions or toggle Screen Capture permissions.',
      stagedAction: {
        id: `act-${Date.now()}`,
        label: 'Inspect Active Screen Frame',
        commandType: 'vision_query',
        target: 'Primary Display Buffer',
        requiresConfirmation: false,
        status: 'completed',
      },
    };
  }

  return {
    reply: `Received "${userText}". In this frontend prototype, commands are routed through the typed Electron IPC adapter (novaBridge) so UI workflows, confirmations, and activity logs can be tested before wiring llama.cpp and OS automation.`,
  };
}
