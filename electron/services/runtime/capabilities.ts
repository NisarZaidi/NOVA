import type { NovaDesktopCapabilities } from '../../shared/protocol';

export function getDesktopCapabilities(): NovaDesktopCapabilities {
  return {
    electronHost: true,
    activityPersistence: true,
    localAi: false,
    voice: false,
    wakeWord: false,
    screenVision: false,
    computerControl: false,
    browserAutomation: false,
    dryRunOnly: true,
    platform: process.platform,
  };
}
