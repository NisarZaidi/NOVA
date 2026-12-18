/** Shared IPC protocol between Electron main and preload (and mirrored in src/types/novaApi.ts). */

export const IPC_CHANNELS = {
  getAppInfo: 'nova:runtime:getAppInfo',
  getAppVersion: 'nova:runtime:getAppVersion',
  getPlatformInfo: 'nova:runtime:getPlatformInfo',
  checkLocalRuntimeHealth: 'nova:runtime:checkHealth',
  getDesktopCapabilities: 'nova:runtime:getDesktopCapabilities',
  stageActivity: 'nova:activity:stage',
  resolveActivity: 'nova:activity:resolve',
  listActivity: 'nova:activity:list',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];

export const ALLOWED_IPC_CHANNELS: readonly IpcChannel[] = Object.values(IPC_CHANNELS);

export const STAGEABLE_CHANNELS = [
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

export type StageableChannel = (typeof STAGEABLE_CHANNELS)[number];

export type ActivitySource = 'Voice' | 'Text' | 'Skill' | 'Vision' | 'Control';

export type ActivityStatus = 'completed' | 'failed' | 'awaiting_confirmation';

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actionTitle: string;
  target: string;
  source: ActivitySource;
  status: ActivityStatus;
  details: string;
  ipcChannel: string;
  requiresConfirmation: boolean;
}

export interface StageActivityRequest {
  channel: StageableChannel;
  actionTitle: string;
  target: string;
  source: ActivitySource;
  requiresConfirmation: boolean;
  id?: string;
}

export interface ResolveActivityRequest {
  entryId: string;
  approved: boolean;
}

export interface NovaAppInfo {
  name: string;
  version: string;
  phase: string;
}

export interface NovaPlatformInfo {
  platform: NodeJS.Platform;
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
  platform: NodeJS.Platform;
}
