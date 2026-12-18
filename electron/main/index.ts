import path from 'node:path';
import { app, BrowserWindow, session, shell } from 'electron';
import { ActivityService } from '../services/activity/service';
import { ActivityStore } from '../services/activity/store';
import { getDesktopCapabilities } from '../services/runtime/capabilities';
import { checkLocalRuntimeHealth } from '../services/runtime/health';
import { getAppInfo, getAppVersion, getPlatformInfo } from '../services/runtime/info';
import { registerIpcHandlers, unregisterIpcHandlers } from './ipc/router';

const isSmokeTest = process.env.NOVA_SMOKE_TEST === '1';
/** Dev UI is used only when explicitly requested (see `npm run dev:electron`). */
const DEV_SERVER_URL = process.env.NOVA_DEV_SERVER_URL;
const useDevServer = Boolean(DEV_SERVER_URL);

let mainWindow: BrowserWindow | null = null;
let activityStore: ActivityStore | null = null;
let activityService: ActivityService | null = null;
let isQuitting = false;

function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}

function resolvePreloadPath(): string {
  return path.join(__dirname, 'preload.cjs');
}

function resolveRendererFile(): string {
  return path.join(app.getAppPath(), 'dist', 'index.html');
}

function applyContentSecurityPolicy(): void {
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const csp = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self' http://127.0.0.1:3000 ws://127.0.0.1:3000 http://localhost:3000 ws://localhost:3000",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ');

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });
}

async function createMainWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    backgroundColor: '#0B0D11',
    title: 'NOVA',
    webPreferences: {
      preload: resolvePreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
    },
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (process.platform === 'darwin' && !isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowedDev = useDevServer && DEV_SERVER_URL ? url.startsWith(DEV_SERVER_URL) : false;
    const allowedFile = url.startsWith('file:');
    if (!allowedDev && !allowedFile) {
      event.preventDefault();
    }
  });

  if (useDevServer && DEV_SERVER_URL) {
    await mainWindow.loadURL(DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    await mainWindow.loadFile(resolveRendererFile());
  }
}

async function runSmokeChecks(service: ActivityService): Promise<void> {
  const appInfo = getAppInfo();
  const version = getAppVersion();
  const platform = getPlatformInfo();
  const health = checkLocalRuntimeHealth();
  const capabilities = getDesktopCapabilities();

  const staged = service.stage({
    channel: 'nova:control:launchApp',
    actionTitle: 'Smoke Test Launch',
    target: 'C:\\Windows\\System32\\notepad.exe',
    source: 'Control',
    requiresConfirmation: true,
    id: `smoke-${Date.now()}`,
  });

  const resolved = service.resolve({ entryId: staged.id, approved: true });
  const listed = service.list();

  if (!health.desktopReady || !health.dryRunOnly || capabilities.computerControl) {
    throw new Error('Smoke check failed: unexpected capability/health flags');
  }
  if (!resolved.entry || resolved.status !== 'completed') {
    throw new Error('Smoke check failed: activity resolve');
  }
  if (!listed.some((entry) => entry.id === staged.id)) {
    throw new Error('Smoke check failed: activity persistence');
  }

  console.log(
    JSON.stringify({
      ok: true,
      appInfo,
      version,
      platform: platform.platform,
      activityCount: listed.length,
      dryRunOnly: health.dryRunOnly,
    })
  );
}

async function bootstrap(): Promise<void> {
  applyContentSecurityPolicy();

  const sqlWasmDirectory = path.join(app.getAppPath(), 'node_modules', 'sql.js', 'dist');
  activityStore = new ActivityStore(app.getPath('userData'), sqlWasmDirectory);
  await activityStore.init();
  activityService = new ActivityService(activityStore);
  registerIpcHandlers(activityService, getMainWindow);

  if (isSmokeTest) {
    await runSmokeChecks(activityService);
    app.quit();
    return;
  }

  await createMainWindow();
}

app.whenReady().then(() => {
  void bootstrap().catch((error) => {
    console.error('NOVA failed to start:', error);
    app.exit(1);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createMainWindow();
    } else {
      mainWindow?.show();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  unregisterIpcHandlers();
  activityStore?.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
