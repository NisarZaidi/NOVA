import os from 'node:os';
import { app } from 'electron';
import type { NovaAppInfo, NovaPlatformInfo } from '../../shared/protocol';

export function getAppInfo(): NovaAppInfo {
  return {
    name: 'NOVA',
    version: app.getVersion(),
    phase: 'phase-1-electron-foundation',
  };
}

export function getAppVersion(): string {
  return app.getVersion();
}

export function getPlatformInfo(): NovaPlatformInfo {
  return {
    platform: process.platform,
    arch: process.arch,
    osRelease: os.release(),
    electronVersion: process.versions.electron ?? 'unknown',
    chromeVersion: process.versions.chrome ?? 'unknown',
    nodeVersion: process.versions.node,
  };
}
