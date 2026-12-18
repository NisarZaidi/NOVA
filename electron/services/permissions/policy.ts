/**
 * Phase 1 permission policy: every OS-touching capability is denied.
 * Staging is allowed for UI workflow testing; execution is never granted.
 */

export type CapabilityId =
  | 'accessibility'
  | 'screen_capture'
  | 'filesystem'
  | 'shell_exec'
  | 'browser_bridge'
  | 'computer_control';

export function isExecutionAllowed(_capability: CapabilityId): boolean {
  return false;
}

export function assertDryRunOnly(): void {
  // Intentionally no-op assertion helper for call sites documenting Phase 1 policy.
}
