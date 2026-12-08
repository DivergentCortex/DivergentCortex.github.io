/**
 * levels.ts - level aliases and the file/sink gate ranks shared by the Node and browser entries.
 * Imports only types, so any bundle target can load it.
 */
import type { LogLevel } from "./types.js";
export type CanonicalLevel = "info" | "success" | "warning" | "error" | "verbose" | "debug";
/** The six canonical levels each syslog-style alias maps to; the record keeps the original level. */
export declare const LEVEL_ALIAS: Record<LogLevel, CanonicalLevel>;
/** Ordering used by the level gate. Warning and error are never gated. */
export declare const LEVEL_RANK: Record<CanonicalLevel, number>;
/** The levels a gate may be set to. */
export declare const GATE_LEVELS: readonly ["debug", "verbose", "info"];
export type GateLevel = (typeof GATE_LEVELS)[number];
