/**
 * Canonical TypeScript identity module, an exact port of py/pyidentity.
 *
 * Provides same-process process-binding resolution, transactional MCP attachment,
 * LISTEN-confirmed revocation monitoring, and O(1) connection-scoped identity verification.
 * Counterpart: py/pyidentity/__init__.py
 */
export {
  ConnectionBindingState,
  autoRegister,
  canonicalize,
  getBindingState,
  getProcessSeatId,
  resetBindingState,
  verifyProcessBinding,
} from "./connection.js";
export type { AutoRegisterOptions, GetProcessSeatIdOptions, VerifyProcessBindingOptions } from "./connection.js";
export { bootstrapParentHost } from "./adoption.js";
export type { BootstrapParentHostOptions } from "./adoption.js";
export { BindingRefused } from "./errors.js";
export {
  bindingIsOpen,
  closeOpenBindingForReservation,
  detachCurrentProcess,
  resolveCurrentProcess,
} from "./resolver.js";
export type { HostOptions, ResolveCurrentProcessOptions } from "./resolver.js";
export {
  IDENTITY_LOG_TARGETS,
  IdentityNotInitialized,
  closeIdentity,
  configuredAtomicWrite,
  configuredConnectFn,
  identityDatabase,
  initIdentity,
  openIdentityLogs,
} from "./runtime.js";
export type { InitIdentityOptions } from "./runtime.js";
export { SeatAlreadyLive } from "./seat-guard.js";
export { ActivationRefused, lockGeneration } from "./generation.js";
export { bindManagedHostOnConnection } from "./binding.js";
export { closeBindingIfHostDead } from "./host-lifecycle.js";
export { getAgentInstanceReservation, releaseAgentInstance } from "./reservations.js";
export { announcePresence, markAgentOffline, recordDeparture } from "./presence.js";
export {
  IDENTITY_CLAIM_VARIABLES,
  refusalReport,
  runRecordedService,
  serveRecordedHost,
} from "./service-bootstrap.js";
export type {
  RecordedHostAdmission,
  RefusalReportOptions,
  RunRecordedServiceOptions,
  ServeRecordedHostOptions,
} from "./service-bootstrap.js";
export type {
  AtomicWrite,
  ConnectFn,
  HostConnection,
  ListenerConnection,
  ListenerNotification,
  QueryResult,
  Row,
} from "./types.js";
