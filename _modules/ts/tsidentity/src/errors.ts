/**
 * Error types for canonical process identity resolution.
 *
 * Port of py/pyidentity/errors.py.
 */

/**
 * No identity may be inferred or allocated after a failed association.
 *
 * Counterpart: py/pyidentity/errors.py:5-10. Python subclasses ValueError; JavaScript has no
 * ValueError, so this extends Error.
 */
export class BindingRefused extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** type(exc).__name__ */
export function errorType(exc: unknown): string {
  return exc instanceof Error ? exc.constructor.name : typeof exc;
}

/** An f-string prints a missing value as None. */
export function shown(value: unknown): string {
  return value === null || value === undefined ? "None" : String(value);
}

/**
 * A refusal's fixed reason, otherwise only the exception class. A driver error can carry a DSN or
 * token in its message, so only a BindingRefused reason is logged.
 */
export function failureDetail(exc: unknown): string {
  return exc instanceof BindingRefused ? `reason=${exc.message}` : `error_type=${errorType(exc)}`;
}

/** Reason code to log sentence. The same table as py/pyidentity/errors.py _REFUSAL_WORDS. */
export const REFUSAL_WORDS: Readonly<Record<string, string>> = {
  no_recorded_process_binding: "this process was not started by a launched agent seat, so no launcher-recorded identity exists for it",
  no_launcher_recorded_identity: "no launcher-recorded identity appeared for this process before the retry window ended",
  process_changed: "the client process changed while its identity was being checked",
  process_ancestry_changed: "the client's parent process changed while its identity was being checked",
  process_binding_mismatch: "the client process does not match the process the launcher recorded",
  parent_generation_mismatch: "the client's parent is not the process the launcher recorded",
  process_owner_mismatch: "the client process belongs to a different user",
  reservation_generation_refused: "the seat's reservation is not live or was replaced by a newer generation",
  ambiguous_process_binding: "more than one recorded identity matches this process",
  ambiguous_managed_pane: "more than one tmux pane matches this process",
  ambiguous_managed_reservation: "more than one managed reservation matches this tmux session",
  managed_enrollment_not_committed: "the managed seat's enrollment has not been committed yet",
  managed_binding_not_visible: "the managed seat's binding was created but is not visible yet",
  managed_process_inventory_invalid: "the tmux pane list could not be read",
  managed_process_inventory_unavailable: "the tmux or process inventory is unavailable",
  managed_process_inventory_changed: "the process tree changed while it was being read",
  managed_process_inventory_cycle: "the process tree contains a parent cycle",
  managed_process_inventory_depth: "the process tree is deeper than the search limit",
  recorded_host_parent_cycle: "the recorded host's parent chain contains a cycle",
  recorded_host_parent_changed: "the recorded host's parent changed while it was being checked",
  recorded_host_parent_depth: "the recorded host's parent chain is deeper than the search limit",
  service_already_bound: "this server process is already attached to a different agent",
  invalid_service_name: "the server name is empty or longer than 80 characters",
  invalid_provider: "the client provider is not one of claude, codex, gemini or grok",
  caller_process_seat_mismatch: "the requested seat is not the seat recorded for this process",
  revocation_listener_not_confirmed: "the binding revocation listener did not confirm within its timeout",
  binding_closed_before_listener_confirmed: "the agent's binding closed before the revocation listener confirmed",
};

/** Error class name to log sentence. The same table as py/pyidentity/errors.py _TYPE_WORDS. */
export const TYPE_WORDS: Readonly<Record<string, string>> = {
  ProcessInspectionError: "OS process evidence for the client could not be read",
  ProcessNotRunning: "the client process is not running",
  SeatAlreadyLive: "that agent seat already has a live process",
  BackendUnavailable: "the credential store (Secret Service) is unavailable",
  TimeoutError: "the identity check timed out",
};

/**
 * The reason an identity operation was refused, in plain words, for a log line.
 *
 * A BindingRefused carries a fixed reason code that is mapped to a sentence; any other error is
 * described by its class alone, because its message can carry a DSN or token.
 */
export function refusalWords(error: unknown): string {
  if (error instanceof BindingRefused) {
    const code = error.message;
    return Object.hasOwn(REFUSAL_WORDS, code) ? REFUSAL_WORDS[code]! : code.replaceAll("_", " ");
  }
  const name = errorType(error);
  return Object.hasOwn(TYPE_WORDS, name) ? TYPE_WORDS[name]! : `an unexpected ${name} stopped the identity check`;
}
