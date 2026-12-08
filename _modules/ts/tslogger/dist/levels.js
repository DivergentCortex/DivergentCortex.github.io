/** The six canonical levels each syslog-style alias maps to; the record keeps the original level. */
export const LEVEL_ALIAS = {
    info: "info", success: "success", warning: "warning", error: "error",
    verbose: "verbose", debug: "debug", notice: "info",
    emergency: "error", alert: "error", critical: "error",
};
/** Ordering used by the level gate. Warning and error are never gated. */
export const LEVEL_RANK = {
    debug: 10, verbose: 15, info: 20, success: 25, warning: 30, error: 40,
};
/** The levels a gate may be set to. */
export const GATE_LEVELS = ["debug", "verbose", "info"];
