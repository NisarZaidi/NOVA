import { randomUUID } from 'node:crypto';
import { isExecutionAllowed } from '../permissions/policy';
import type {
  ActivityLogEntry,
  ResolveActivityRequest,
  StageActivityRequest,
} from '../../shared/protocol';
import { STAGEABLE_CHANNELS } from '../../shared/protocol';
import { ActivityStore } from './store';

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function assertStageableChannel(channel: string): asserts channel is StageActivityRequest['channel'] {
  if (!(STAGEABLE_CHANNELS as readonly string[]).includes(channel)) {
    throw new Error(`Unauthorized or unknown stage channel: ${channel}`);
  }
}

function sanitizeText(value: unknown, field: string, max = 500): string {
  if (typeof value !== 'string') {
    throw new Error(`${field} must be a string`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${field} must not be empty`);
  }
  if (trimmed.length > max) {
    throw new Error(`${field} exceeds maximum length of ${max}`);
  }
  return trimmed;
}

function sanitizeSource(value: unknown): ActivityLogEntry['source'] {
  const allowed = ['Voice', 'Text', 'Skill', 'Vision', 'Control'] as const;
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw new Error('source must be a valid ActivitySource');
  }
  return value as ActivityLogEntry['source'];
}

export class ActivityService {
  constructor(private readonly store: ActivityStore) {}

  list(): ActivityLogEntry[] {
    return this.store.list();
  }

  stage(raw: StageActivityRequest): ActivityLogEntry {
    assertStageableChannel(raw.channel);
    const actionTitle = sanitizeText(raw.actionTitle, 'actionTitle', 200);
    const target = sanitizeText(raw.target, 'target', 1000);
    const source = sanitizeSource(raw.source);
    const requiresConfirmation = Boolean(raw.requiresConfirmation);

    // Phase 1 hard rule: never execute OS actions.
    if (isExecutionAllowed('computer_control')) {
      throw new Error('Unexpected execution grant in Phase 1');
    }

    const id =
      typeof raw.id === 'string' && raw.id.trim().length > 0
        ? sanitizeText(raw.id, 'id', 120)
        : `act-${randomUUID()}`;

    const status: ActivityLogEntry['status'] = requiresConfirmation
      ? 'awaiting_confirmation'
      : 'completed';

    const entry: ActivityLogEntry = {
      id,
      timestamp: formatCurrentTime(),
      actionTitle,
      target,
      source,
      status,
      details: requiresConfirmation
        ? `Dry-run staged on ${raw.channel}. Awaiting confirmation. No OS action will execute in Phase 1.`
        : `Dry-run recorded on ${raw.channel}. No host OS action was executed.`,
      ipcChannel: raw.channel,
      requiresConfirmation,
    };

    this.store.upsert(entry);
    return entry;
  }

  resolve(raw: ResolveActivityRequest): { status: 'completed' | 'failed'; entry: ActivityLogEntry | null } {
    const entryId = sanitizeText(raw.entryId, 'entryId', 120);
    const approved = Boolean(raw.approved);

    const existing = this.store.getById(entryId);
    if (!existing) {
      return { status: approved ? 'completed' : 'failed', entry: null };
    }

    if (existing.status !== 'awaiting_confirmation') {
      return { status: existing.status === 'failed' ? 'failed' : 'completed', entry: existing };
    }

    // Still dry-run only — approval acknowledges the staged intent, it does not run OS code.
    const status: 'completed' | 'failed' = approved ? 'completed' : 'failed';
    const updated: ActivityLogEntry = {
      ...existing,
      status,
      timestamp: formatCurrentTime(),
      details: approved
        ? `Approved in dry-run mode. OS execution is disabled in Phase 1 (${existing.ipcChannel}).`
        : `Rejected by user. No OS action was executed (${existing.ipcChannel}).`,
    };

    this.store.upsert(updated);
    return { status, entry: updated };
  }
}
