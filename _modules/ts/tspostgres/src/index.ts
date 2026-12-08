/**
 * Canonical TypeScript PostgreSQL connection module, the native Node counterpart of
 * py/pypostgres' connection supply.
 *
 * A service names its stored credential once and receives pooled transactional connections, an
 * atomic write, a direct LISTEN connection and the identity host tsidentity needs. The DSN is
 * resolved through tssecrets inside the connecting call and never returned to a caller.
 * Counterpart: py/pypostgres/__init__.py (the Database/init_db query layer is not ported).
 */
export {
  atomicWrite,
  closeHosts,
  connect,
  defaultConnectionHost,
  getConn,
  getConnectionHost,
  getIdentityHost,
  initConnection,
} from "./runtime.js";
export type { HostOptions } from "./runtime.js";
export { ConnectionHost } from "./connection-host.js";
export { IdentityHost } from "./identity-host.js";
export {
  DatabaseConfigurationError,
  DatabaseConnectError,
  DatabaseError,
  IdentityHostError,
  InvalidStatement,
  ReadOnlyViolation,
  StatementTimeout,
  classifyError,
} from "./errors.js";
export type { DatabaseErrorCode } from "./errors.js";
export { DEFAULT_SETTINGS, loadSettings } from "./settings.js";
export type { PostgresSettings } from "./settings.js";
export { LOG_TARGET } from "./log-target.js";
export type { AtomicWrite, Connection, ConnectFn, ListenerClient, ListenerNotification, QueryResult, Row } from "./types.js";
