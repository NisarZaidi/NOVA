import type { NovaRuntimeHealth } from '../../shared/protocol';

/**
 * Phase 1: desktop bridge is healthy; local AI / automation are not ready yet.
 */
export function checkLocalRuntimeHealth(): NovaRuntimeHealth {
  return {
    online: true,
    bridgeMode: 'electron-ipc',
    desktopReady: true,
    localAiReady: false,
    dryRunOnly: true,
    message:
      'Electron host connected. Local AI, voice, vision, and OS automation are not enabled in Phase 1. Actions stay dry-run only.',
  };
}
