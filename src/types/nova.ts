export type NavSection =
  | 'dashboard'
  | 'assistant'
  | 'control'
  | 'vision'
  | 'memory'
  | 'skills'
  | 'models'
  | 'activity'
  | 'settings';

export type LocalAIStatus = 'online' | 'offline';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export type InteractionMode = 'voice_text' | 'push_to_talk' | 'text_only';

export type ActivityStatus = 'completed' | 'failed' | 'awaiting_confirmation';

export type ActivitySource = 'Voice' | 'Text' | 'Skill' | 'Vision' | 'Control';

export interface StagedActionPreview {
  id: string;
  label: string;
  commandType: 'app_launch' | 'file_op' | 'browser_macro' | 'input_macro' | 'vision_query';
  target: string;
  requiresConfirmation: boolean;
  status: ActivityStatus;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modality: 'voice' | 'text';
  stagedAction?: StagedActionPreview;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: string;
  summary: string;
  messages: ConversationMessage[];
}

export interface SystemResourceMetric {
  id: 'ram' | 'cpu' | 'gpu' | 'storage';
  label: string;
  usedLabel: string;
  totalLabel: string;
  percentage: number;
  detail: string;
}

export interface QuickActionCardItem {
  id: string;
  title: string;
  description: string;
  category: 'applications' | 'files' | 'browser';
  shortcut: string;
  targetPathOrUrl: string;
}

export interface DesktopApplication {
  id: string;
  name: string;
  category: string;
  executablePath: string;
  running: boolean;
  lastLaunched: string;
}

export interface ManagedFileEntry {
  id: string;
  name: string;
  path: string;
  kind: 'folder' | 'document' | 'code' | 'archive';
  size: string;
  modifiedAt: string;
}

export interface BrowserAutomationTask {
  id: string;
  name: string;
  targetDomain: string;
  description: string;
  requiresConfirmation: boolean;
  lastRun: string;
}

export interface PermissionPolicy {
  id: 'accessibility' | 'screen_capture' | 'filesystem' | 'shell_exec' | 'browser_bridge';
  title: string;
  scopeDescription: string;
  granted: boolean;
  requireConfirmation: boolean;
}

export interface VisionDetectedRegion {
  id: string;
  label: string;
  windowTitle: string;
  bounds: { x: number; y: number; w: number; h: number };
  confidence: string;
  summary: string;
  extractedText: string;
}

export interface MemoryRecord {
  id: string;
  title: string;
  excerpt: string;
  category: 'conversation' | 'context' | 'workflow';
  createdAt: string;
  tokenCount: number;
}

export interface UserPreferenceItem {
  id: string;
  key: string;
  value: string;
  scope: 'System' | 'Voice' | 'Applications' | 'Privacy';
  updatedAt: string;
}

export interface AutomationSkill {
  id: string;
  name: string;
  triggerPhrase: string;
  description: string;
  category: 'System' | 'Files' | 'Browser' | 'Custom';
  enabled: boolean;
  requiresConfirmation: boolean;
  steps: string[];
  lastTriggered?: string;
}

export type ModelCapability = 'chat' | 'vision' | 'stt' | 'tts';

export type ModelInstallState = 'installed' | 'downloading' | 'available';

export interface LocalAIModel {
  id: string;
  name: string;
  family: string;
  capability: ModelCapability;
  quantization: string;
  parameterSize: string;
  storageSizeGb: number;
  ramRequiredGb: number;
  compatibility: 'optimal' | 'compatible' | 'heavy';
  installState: ModelInstallState;
  downloadProgress: number;
  isSelected: boolean;
  description: string;
}

export interface HardwareProfile {
  deviceName: string;
  osPlatform: string;
  cpu: string;
  totalRamGb: number;
  gpuName: string;
  vramGb: number;
  freeStorageGb: number;
  recommendedTier: string;
}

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

export interface NovaSettingsState {
  general: {
    displayName: string;
    language: string;
    workspaceDirectory: string;
    compactDensity: boolean;
  };
  voice: {
    wakeWordEnabled: boolean;
    wakePhrase: string;
    sensitivity: number;
    inputDevice: string;
    autoStopSilenceMs: number;
    ttsVoice: string;
    ttsSpeed: number;
  };
  localAI: {
    runtimeBackend: 'llama.cpp' | 'Ollama' | 'MLX';
    contextWindow: number;
    gpuOffloadLayers: number;
    temperature: number;
    streamTokens: boolean;
  };
  privacy: {
    airGappedMode: boolean;
    confirmationLevel: 'always_system' | 'destructive_only' | 'manual_all';
    redactSensitivePaths: boolean;
    storeConversationHistory: boolean;
  };
  startup: {
    launchAtLogin: boolean;
    startMinimizedToTray: boolean;
    preloadDefaultModel: boolean;
    registerGlobalHotkey: string;
  };
  theme: {
    mode: 'dark' | 'light' | 'system';
    accentPalette: 'cyan-violet' | 'pure-cyan' | 'indigo-blue';
    reducedMotion: boolean;
  };
}
