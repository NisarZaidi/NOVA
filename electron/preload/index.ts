import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/protocol';

/**
 * Sandboxed preload: only electron APIs are available.
 * Expose a narrow, typed surface — never raw ipcRenderer.
 */
const novaAPI = {
  getAppInfo: () => ipcRenderer.invoke(IPC_CHANNELS.getAppInfo),
  getAppVersion: () => ipcRenderer.invoke(IPC_CHANNELS.getAppVersion),
  getPlatformInfo: () => ipcRenderer.invoke(IPC_CHANNELS.getPlatformInfo),
  checkLocalRuntimeHealth: () => ipcRenderer.invoke(IPC_CHANNELS.checkLocalRuntimeHealth),
  getDesktopCapabilities: () => ipcRenderer.invoke(IPC_CHANNELS.getDesktopCapabilities),
  stageActivity: (payload: unknown) => ipcRenderer.invoke(IPC_CHANNELS.stageActivity, payload),
  resolveActivity: (payload: unknown) => ipcRenderer.invoke(IPC_CHANNELS.resolveActivity, payload),
  listActivity: () => ipcRenderer.invoke(IPC_CHANNELS.listActivity),
};

contextBridge.exposeInMainWorld('novaAPI', novaAPI);
