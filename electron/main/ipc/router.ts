import { ipcMain, type BrowserWindow, type IpcMainInvokeEvent } from 'electron';
import { ActivityService } from '../../services/activity/service';
import { getDesktopCapabilities } from '../../services/runtime/capabilities';
import { checkLocalRuntimeHealth } from '../../services/runtime/health';
import { getAppInfo, getAppVersion, getPlatformInfo } from '../../services/runtime/info';
import {
  ALLOWED_IPC_CHANNELS,
  IPC_CHANNELS,
  type IpcChannel,
  type ResolveActivityRequest,
  type StageActivityRequest,
} from '../../shared/protocol';

function assertAllowedChannel(channel: string): asserts channel is IpcChannel {
  if (!(ALLOWED_IPC_CHANNELS as readonly string[]).includes(channel)) {
    throw new Error(`IPC channel is not allowlisted: ${channel}`);
  }
}

function assertTrustedSender(event: IpcMainInvokeEvent, getMainWindow: () => BrowserWindow | null): void {
  const mainWindow = getMainWindow();
  if (!mainWindow || event.sender !== mainWindow.webContents) {
    throw new Error('IPC sender is not the main application window');
  }
}

export function registerIpcHandlers(
  activityService: ActivityService,
  getMainWindow: () => BrowserWindow | null
): void {
  const wrap = <T>(channel: IpcChannel, handler: (event: IpcMainInvokeEvent, ...args: unknown[]) => T | Promise<T>) => {
    assertAllowedChannel(channel);
    ipcMain.removeHandler(channel);
    ipcMain.handle(channel, async (event, ...args: unknown[]) => {
      assertTrustedSender(event, getMainWindow);
      return handler(event, ...args);
    });
  };

  wrap(IPC_CHANNELS.getAppInfo, async () => getAppInfo());
  wrap(IPC_CHANNELS.getAppVersion, async () => getAppVersion());
  wrap(IPC_CHANNELS.getPlatformInfo, async () => getPlatformInfo());
  wrap(IPC_CHANNELS.checkLocalRuntimeHealth, async () => checkLocalRuntimeHealth());
  wrap(IPC_CHANNELS.getDesktopCapabilities, async () => getDesktopCapabilities());
  wrap(IPC_CHANNELS.listActivity, async () => activityService.list());
  wrap(IPC_CHANNELS.stageActivity, async (_event, payload) => {
    return activityService.stage(payload as StageActivityRequest);
  });
  wrap(IPC_CHANNELS.resolveActivity, async (_event, payload) => {
    return activityService.resolve(payload as ResolveActivityRequest);
  });
}

export function unregisterIpcHandlers(): void {
  for (const channel of ALLOWED_IPC_CHANNELS) {
    ipcMain.removeHandler(channel);
  }
}
