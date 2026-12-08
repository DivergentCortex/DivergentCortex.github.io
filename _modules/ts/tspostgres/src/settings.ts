/**
 * settings.ts - PostgreSQL limits, a port of py/pypostgres/settings.py.
 *
 * Values are ingested once through tsconfig getEnvNumber (TSPOSTGRES_* variables) and bounds-checked
 * here. Failures never log a value: a rejected setting reports its class only.
 */
import { getEnvNumber } from "../../tsconfig/dist/index.js";
import { log } from "../../tslogger/dist/index.js";
import { DatabaseConfigurationError } from "./errors.js";
import { LOG_TARGET } from "./log-target.js";

const MAX_DRIVER_MILLISECONDS = 2_147_483_647;

export interface PostgresSettings {
  /** Connections the pool keeps open while idle. */
  readonly poolMin: number;
  /** Connections the pool may hold at once. */
  readonly poolMax: number;
  /** Seconds a lease waits for a free connection before failing. */
  readonly poolTimeoutSeconds: number;
  /** Server-side statement_timeout applied to every pooled connection. */
  readonly statementTimeoutMs: number;
  /** Milliseconds one physical connection attempt may take, so an unreachable database never stalls. */
  readonly connectTimeoutMs: number;
  /** Seconds an idle connection above poolMin is kept before the pool closes it. */
  readonly poolMaxIdleSeconds: number;
}

export const DEFAULT_SETTINGS: PostgresSettings = Object.freeze({
  poolMin: 0,
  poolMax: 5,
  poolTimeoutSeconds: 10,
  statementTimeoutMs: 15_000,
  connectTimeoutMs: 5_000,
  poolMaxIdleSeconds: 60,
});

function isInteger(value: number, minimum: number, maximum: number): boolean {
  return Number.isInteger(value) && value >= minimum && value <= maximum;
}

function isPositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/** Throw DatabaseConfigurationError unless every bound holds. */
export function validateSettings(settings: PostgresSettings): PostgresSettings {
  const ok = isInteger(settings.poolMax, 1, Number.MAX_SAFE_INTEGER)
    && isInteger(settings.poolMin, 0, settings.poolMax)
    && isPositive(settings.poolTimeoutSeconds)
    && isPositive(settings.poolMaxIdleSeconds)
    && isInteger(settings.statementTimeoutMs, 1, MAX_DRIVER_MILLISECONDS)
    && isInteger(settings.connectTimeoutMs, 1, MAX_DRIVER_MILLISECONDS);
  if (!ok) {
    log(
      "PostgreSQL settings rejected; check numeric types and bounds (pool_min 0..pool_max, pool_max >= 1, positive "
      + "timeouts, statement_timeout_ms and connect_timeout_ms 1..2147483647)",
      "error",
      { target: LOG_TARGET },
    );
    throw new DatabaseConfigurationError();
  }
  return settings;
}

/**
 * Read the process-wide settings once, without logging values. The caller's overrides win over the
 * TSPOSTGRES_* environment variables, which win over the defaults.
 */
export function loadSettings(overrides: Partial<PostgresSettings> = {}): PostgresSettings {
  log("Loading PostgreSQL settings", "debug", { target: LOG_TARGET });
  let settings: PostgresSettings;
  try {
    settings = {
      poolMin: overrides.poolMin ?? getEnvNumber("TSPOSTGRES_POOL_MIN", DEFAULT_SETTINGS.poolMin) ?? DEFAULT_SETTINGS.poolMin,
      poolMax: overrides.poolMax ?? getEnvNumber("TSPOSTGRES_POOL_MAX", DEFAULT_SETTINGS.poolMax) ?? DEFAULT_SETTINGS.poolMax,
      poolTimeoutSeconds: overrides.poolTimeoutSeconds
        ?? getEnvNumber("TSPOSTGRES_POOL_TIMEOUT_S", DEFAULT_SETTINGS.poolTimeoutSeconds) ?? DEFAULT_SETTINGS.poolTimeoutSeconds,
      statementTimeoutMs: overrides.statementTimeoutMs
        ?? getEnvNumber("TSPOSTGRES_STATEMENT_TIMEOUT_MS", DEFAULT_SETTINGS.statementTimeoutMs) ?? DEFAULT_SETTINGS.statementTimeoutMs,
      connectTimeoutMs: overrides.connectTimeoutMs
        ?? getEnvNumber("TSPOSTGRES_CONNECT_TIMEOUT_MS", DEFAULT_SETTINGS.connectTimeoutMs) ?? DEFAULT_SETTINGS.connectTimeoutMs,
      poolMaxIdleSeconds: overrides.poolMaxIdleSeconds
        ?? getEnvNumber("TSPOSTGRES_POOL_MAX_IDLE_S", DEFAULT_SETTINGS.poolMaxIdleSeconds) ?? DEFAULT_SETTINGS.poolMaxIdleSeconds,
    };
  } catch {
    log("PostgreSQL settings rejected; an environment variable is not a number", "error", { target: LOG_TARGET });
    throw new DatabaseConfigurationError();
  }
  validateSettings(settings);
  log(
    `PostgreSQL settings validated (pool_min=${settings.poolMin}, pool_max=${settings.poolMax}, `
    + `pool_max_idle_s=${settings.poolMaxIdleSeconds}, statement_timeout_ms=${settings.statementTimeoutMs}, `
    + `connect_timeout_ms=${settings.connectTimeoutMs})`,
    "info",
    { target: LOG_TARGET },
  );
  return settings;
}
