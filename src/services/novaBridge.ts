import type { ActivityLogEntry, StagedActionPreview } from '../types/nova';
import type { NovaAPI, NovaRuntimeHealth, NovaStageableChannel } from '../types/novaApi';
import { NOVA_STAGEABLE_CHANNELS } from '../types/novaApi';

/**
 * Electron / Node.js IPC Bridge Interface
 * ---------------------------------------------------------------------------
 * Separates React UI state from host desktop execution.
 * When packaged inside Electron, `window.novaAPI` is injected via preload
 * using contextBridge.exposeInMainWorld('novaAPI', ...).
 * In browser prototype mode, PrototypeDesktopBridge simulates dry-run staging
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
    id?: string;
  }) => Promise<ActivityLogEntry>;
  resolveConfirmation: (
    entryId: string,
    approved: boolean
  ) => Promise<{ status: 'completed' | 'failed' }>;
  checkLocalRuntimeHealth: () => Promise<NovaRuntimeHealth>;
  listActivity: () => Promise<ActivityLogEntry[]>;
  getNovaAPI: () => NovaAPI | undefined;
}

function formatCurrentTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function isStageableChannel(channel: string): channel is NovaStageableChannel {
  return (NOVA_STAGEABLE_CHANNELS as readonly string[]).includes(channel);
}

class PrototypeDesktopBridge implements ElectronIpcAdapter {
  public getNovaAPI(): NovaAPI | undefined {
    return typeof window !== 'undefined' ? window.novaAPI : undefined;
  }

  public get isConnected(): boolean {
    return Boolean(this.getNovaAPI());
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
    id?: string;
  }): Promise<ActivityLogEntry> {
    const api = this.getNovaAPI();
    if (api) {
      if (!isStageableChannel(payload.channel)) {
        throw new Error(`Channel is not allowlisted for staging: ${payload.channel}`);
      }
      return api.stageActivity({
        channel: payload.channel,
        actionTitle: payload.actionTitle,
        target: payload.target,
        source: payload.source,
        requiresConfirmation: payload.requiresConfirmation,
        id: payload.id,
      });
    }

    const status = payload.requiresConfirmation ? 'awaiting_confirmation' : 'completed';
    return {
      id: payload.id ?? `act-${Date.now()}`,
      timestamp: formatCurrentTime(),
      actionTitle: payload.actionTitle,
      target: payload.target,
      source: payload.source,
      status,
      details: payload.requiresConfirmation
        ? `Browser dry-run staged on ${payload.channel}. Awaiting confirmation. No OS action executed.`
        : `Browser dry-run recorded on ${payload.channel}. No host OS action was executed.`,
      ipcChannel: payload.channel,
      requiresConfirmation: payload.requiresConfirmation,
    };
  }

  public async resolveConfirmation(
    entryId: string,
    approved: boolean
  ): Promise<{ status: 'completed' | 'failed' }> {
    const api = this.getNovaAPI();
    if (api) {
      const result = await api.resolveActivity({ entryId, approved });
      return { status: result.status };
    }
    return { status: approved ? 'completed' : 'failed' };
  }

  public async checkLocalRuntimeHealth(): Promise<NovaRuntimeHealth> {
    const api = this.getNovaAPI();
    if (api) {
      return api.checkLocalRuntimeHealth();
    }
    return {
      online: true,
      bridgeMode: 'browser-prototype',
      desktopReady: false,
      localAiReady: false,
      dryRunOnly: true,
      message:
        'Running in browser preview. Connect Electron (`npm run dev:electron`) for the desktop host bridge.',
    };
  }

  public async listActivity(): Promise<ActivityLogEntry[]> {
    const api = this.getNovaAPI();
    if (api) {
      return api.listActivity();
    }
    return [];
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
        'Command routing is paused (Local AI Offline). Switch Online in the top bar to preview dry-run command staging. Live local models are not connected in Phase 1.',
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
      reply: `Dry-run staged a desktop launch intent for "${label}". No host process will start in Phase 1 — confirm below only to exercise the approval workflow.`,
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
        'Dry-run prepared a scoped local file index query preview. Live filesystem search is not enabled in Phase 1.',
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
        'Dry-run staged a Vision & Browser inspection preview. Live capture and browser automation are not enabled in Phase 1.',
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
    reply: `Received "${userText}". Phase 1 routes UI workflows through the Electron IPC bridge (novaAPI) with dry-run activity logging only — no local LLM and no OS automation yet.`,
  };
}
