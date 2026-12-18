import type { ActivityLogEntry, ActivitySource } from './nova';

/** Channels the renderer may request for dry-run activity staging only. */
export const NOVA_STAGEABLE_CHANNELS = [
  'nova:control:launchApp',
  'nova:files:search',
  'nova:files:indexQuery',
  'nova:files:reveal',
  'nova:files:inspect',
  'nova:vision:inspect',
  'nova:browser:bridge',
  'nova:browser:runTask',
  'nova:skills:execute',
] as const;

export type NovaStageableChannel = (typeof NOVA_STAGEABLE_CHANNELS)[number];

export interface NovaAppInfo {
  name: string;
  version: string;
  phase: string;
}

export interface NovaPlatformInfo {
  platform: string;
  arch: string;
  osRelease: string;
  electronVersion: string;
  chromeVersion: string;
  nodeVersion: string;
}

export interface NovaRuntimeHealth {
  online: boolean;
  bridgeMode: 'electron-ipc' | 'browser-prototype';
  desktopReady: boolean;
  localAiReady: boolean;
  dryRunOnly: boolean;
  message: string;
}

export interface NovaDesktopCapabilities {
  electronHost: boolean;
  activityPersistence: boolean;
  localAi: boolean;
  voice: boolean;
  wakeWord: boolean;
  screenVision: boolean;
  computerControl: boolean;
  browserAutomation: boolean;
  dryRunOnly: boolean;
  platform: string;
}

export interface StageActivityRequest {
  channel: NovaStageableChannel;
  actionTitle: string;
  target: string;
  source: ActivitySource;
  requiresConfirmation: boolean;
  /** Optional client-suggested id (e.g. staged action id from chat). */
  id?: string;
}

export interface ResolveActivityRequest {
  entryId: string;
  approved: boolean;
}

export interface ResolveActivityResult {
  status: 'completed' | 'failed';
  entry: ActivityLogEntry | null;
}

/**
 * Typed API exposed by Electron preload via contextBridge.
 * Renderer must never gain raw ipcRenderer or Node access.
 */
export interface NovaAPI {
  getAppInfo: () => Promise<NovaAppInfo>;
  getAppVersion: () => Promise<string>;
  getPlatformInfo: () => Promise<NovaPlatformInfo>;
  checkLocalRuntimeHealth: () => Promise<NovaRuntimeHealth>;
  getDesktopCapabilities: () => Promise<NovaDesktopCapabilities>;
  stageActivity: (payload: StageActivityRequest) => Promise<ActivityLogEntry>;
  resolveActivity: (payload: ResolveActivityRequest) => Promise<ResolveActivityResult>;
  listActivity: () => Promise<ActivityLogEntry[]>;
}

declare global {
  interface Window {
    novaAPI?: NovaAPI;
  }
}

export {};
