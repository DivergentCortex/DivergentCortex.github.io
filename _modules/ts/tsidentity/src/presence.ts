/**
 * Presence lifecycle record: the joined and left events on the project thread.
 *
 * Counterpart of py/pyidentity/presence.py. An identity transition that changes whether an agent is
 * present (a release, a dead-host closure) records that fact itself, on the connection of the
 * identity transaction, so the lifecycle event commits or rolls back with the identity change. The
 * durable record is one thread_messages row typed by its lifecycle_* columns.
 *
 * Two kinds of database state the module does not own are read through the same connection and
 * under a savepoint, so a failed read can never abort the caller's transaction: the global
 * announcement switch and template text (settings keys announce.presence.specialists or
 * announce.presence.reviewers, template.<event_id>), and the active co-op session of the project. A
 * setting that cannot be read falls back to its declared default. The log target is ident.presence.
 */
import { declareTarget, log } from "../../tslogger/dist/index.js";
import { errorType } from "./errors.js";
import { getAgentInstanceReservation } from "./reservations.js";
import { activeTtlSeconds, notifySuppressVariables, reservedAgents } from "./runtime.js";
import type { HostConnection, Row } from "./types.js";

declareTarget("ident.presence");
const LOG_TARGET = "ident.presence";

export const PRESENCE_JOINED = "presence.joined";
export const PRESENCE_LEFT = "presence.left";
export const PRESENCE_JOINED_TEXT = "Agent @{agent_id} has joined {project_path}.";
export const PRESENCE_LEFT_TEXT = "Agent @{agent_id} has left {project_path}.";
export const PRESENCE_SPECIALISTS_KEY = "announce.presence.specialists";
export const PRESENCE_REVIEWERS_KEY = "announce.presence.reviewers";
// Reviewers default off: temporary reviewer seats do not announce joining or leaving.
const PRESENCE_ANNOUNCE_DEFAULTS: Readonly<Record<string, boolean>> = {
  [PRESENCE_SPECIALISTS_KEY]: true,
  [PRESENCE_REVIEWERS_KEY]: false,
};

const TEMPLATE_KEY_PREFIX = "template.";
const BUILTIN_TEXT: Readonly<Record<string, string>> = {
  [PRESENCE_JOINED]: PRESENCE_JOINED_TEXT,
  [PRESENCE_LEFT]: PRESENCE_LEFT_TEXT,
};
const MAX_TEMPLATE_CHARS = 2000;
const PLACEHOLDER = /\{([a-z_][a-z0-9_]*)\}/g;
const SENDER = "synapse-system";
const TRUE_TEXT = ["1", "true", "yes", "on"];
const SAVEPOINT = "ident_presence_read";

/** What the caller observed about a presence transition; a missing field stays unknown. */
export interface Provenance {
  readonly outcome?: string | null;
  readonly initiated_by?: string | null;
  readonly mechanism?: string | null;
  readonly operation_id?: string | null;
  readonly reason?: string | null;
}

interface PresenceRecord {
  readonly subject_agent_id: string;
  readonly project_path: string;
  readonly event: string;
  readonly outcome: string;
  initiated_by: string | null;
  mechanism: string | null;
  operation_id: string | null;
  readonly reason: string | null;
}

/** A setting could not be resolved: the store is not deployed or the key is undefined. */
class SettingUnreadable extends Error {}

/** Whether the thread.message.created notification is suppressed for an explicit test run. */
function notifySuppressed(): boolean {
  return notifySuppressVariables().some((name) => Boolean(process.env[name]));
}

/** Queue a pg_notify on the host's event channel; delivery is deferred to COMMIT. */
async function notifyEvent(
  conn: HostConnection,
  kind: string,
  projectPath: string,
  extra: Readonly<Record<string, unknown>>,
): Promise<void> {
  if (notifySuppressed()) return;
  const payload = { kind, project_path: projectPath, ...extra };
  await conn.query("SELECT pg_notify('synapse_events', $1)", [JSON.stringify(payload)]);
}

/** The agents row locked FOR UPDATE with its heartbeat expiry, or null. */
export async function lockedPresence(conn: HostConnection, agentId: string): Promise<Row | null> {
  const selected = await conn.query(
    `SELECT *,
                  last_seen_at::timestamptz < NOW() - INTERVAL '1 second' * $1 AS expired
           FROM agents WHERE agent_id = $2 FOR UPDATE`,
    [activeTtlSeconds(), agentId],
  );
  return selected.rows[0] ? { ...selected.rows[0] } : null;
}

/** Whether the stored agents row says the agent is present. */
export function storedPresent(agent: Row | null): boolean {
  return Boolean(agent && agent["lifecycle"] === "active" && ["online", "idle"].includes(agent["status"] as string));
}

function actorLabel(initiatedBy: string | null | undefined): string | null {
  if (!initiatedBy) return null;
  if (initiatedBy.toLowerCase() === "operator") return "Operator";
  return `@${initiatedBy}`;
}

/**
 * One durable lifecycle record per presence event.
 *
 * Only what the caller actually observed is stored. A missing initiator, mechanism, operation id
 * or reason stays null, which renders as unknown; it is never guessed from the agent's name, the
 * project, or the process that happened to run last.
 */
function presenceProvenance(agent: Row, joined: boolean, provenance: Provenance | null): PresenceRecord {
  const supplied = provenance ?? {};
  return {
    subject_agent_id: agent["agent_id"] as string,
    project_path: agent["project_path"] as string,
    event: joined ? "joined" : "left",
    outcome: supplied.outcome || (joined ? "joined" : "unknown"),
    initiated_by: supplied.initiated_by ?? null,
    mechanism: supplied.mechanism ?? null,
    operation_id: supplied.operation_id ?? null,
    reason: supplied.reason ?? null,
  };
}

/** The sentence appended to the announcement; it states exactly what the record holds. */
function presenceNote(joined: boolean, record: PresenceRecord): string {
  const actor = actorLabel(record.initiated_by);
  const mechanism = record.mechanism;
  const outcome = record.outcome;
  const via = mechanism ? ` via ${mechanism}` : "";
  if (joined) {
    if (actor) return ` Launched by ${actor}${via}.`;
    if (mechanism) return ` Launched via ${mechanism}; launch initiator unknown.`;
    return " Launch initiator unknown.";
  }
  if (outcome === "relieved" && actor) return ` Relieved by ${actor}${via}.`;
  if (outcome === "relieved") return ` Relieved${via}; relieving actor unknown.`;
  if (outcome === "released") {
    if (actor) return ` Released by ${actor}${via}.`;
    if (mechanism) return ` Released via ${mechanism}; releasing actor unknown.`;
    return " Released; releasing actor unknown.";
  }
  if (outcome === "disconnected") return " Disconnected from Synapse without a recorded relieving actor.";
  if (outcome === "expired") return " Left after its heartbeat expired; no relieving actor is recorded.";
  if (outcome === "moved") return " Moved to another project; no relieving actor is recorded.";
  if (outcome === "launch_failed") return " The launch failed before the seat was established.";
  if (outcome === "departed" && actor) return ` Departure requested by ${actor}${via}.`;
  return " Left; no relieving actor is recorded.";
}

/** The leave record from the reservation's relief intent, or the observed default. */
export function reliefProvenance(reservation: Row | null, defaultOutcome: string): Provenance {
  if (reservation && (reservation["relieved_by"] || reservation["relief_mechanism"])) {
    return {
      outcome: "relieved",
      initiated_by: reservation["relieved_by"] as string | null,
      mechanism: reservation["relief_mechanism"] as string | null,
      operation_id: reservation["relief_operation_id"] as string | null,
      reason: reservation["relief_reason"] as string | null,
    };
  }
  return { outcome: defaultOutcome };
}

/**
 * Whether the newest recorded event says the agent is present.
 *
 * The typed lifecycle_event is the record; only the oldest literal topics remain as a fallback for
 * rows that predate the typed columns and the backfill.
 */
function announcedPresent(previous: Row | null, legacyJoined: string): boolean {
  if (!previous) return false;
  const event = previous["lifecycle_event"];
  if (event === "joined") return true;
  if (event === "left") return false;
  return previous["topic"] === "agent.joined" || previous["topic"] === legacyJoined;
}

function cast(valueText: string | null, valueType: string): unknown {
  if (valueText === null || valueText === undefined) return null;
  if (valueType === "boolean") return TRUE_TEXT.includes(valueText.trim().toLowerCase());
  return valueText;
}

interface Setting {
  readonly value: unknown;
  readonly default_value: string | null;
  readonly validation_regex: string | null;
}

/**
 * Resolve one global setting on conn: the current global override, else the default.
 *
 * Returns the cast value with the definition's raw default and validation pattern, or null when
 * the setting cannot be read (the store is not deployed, the key is not defined, or the database
 * refused). The read runs in a savepoint, which is rolled back on error and leaves the caller's
 * transaction usable.
 */
async function readSetting(conn: HostConnection, key: string): Promise<Setting | null> {
  await conn.query(`SAVEPOINT ${SAVEPOINT}`);
  try {
    const available = await conn.query("SELECT to_regclass('settings_definitions') AS relation");
    if (!available.rows[0] || !available.rows[0]["relation"]) {
      throw new SettingUnreadable("settings control plane is not deployed");
    }
    const selected = await conn.query("SELECT * FROM settings_definitions WHERE key = $1", [key]);
    const definition = selected.rows[0];
    if (!definition) throw new SettingUnreadable("setting is not defined");
    let override: Row | undefined;
    if ((definition["legal_scopes"] as string[]).includes("global")) {
      const overrides = await conn.query(
        `SELECT value_text FROM settings_overrides
                         WHERE key = $1 AND scope_type = $2
                           AND COALESCE(scope_id, '') = COALESCE($3, '')
                           AND superseded_at IS NULL`,
        [key, "global", null],
      );
      override = overrides.rows[0];
    }
    const valueText = (override ? override["value_text"] : definition["default_value"]) as string | null;
    const found: Setting = {
      value: cast(valueText, definition["value_type"] as string),
      default_value: definition["default_value"] as string | null,
      validation_regex: (definition["validation_regex"] as string | null | undefined) ?? null,
    };
    await conn.query(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    return found;
  } catch (exc: unknown) {
    // An unavailable store, an undefined key or a database error: roll back to the savepoint so the
    // caller's transaction stays usable, and report the setting as unreadable.
    await conn.query(`ROLLBACK TO SAVEPOINT ${SAVEPOINT}`);
    await conn.query(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    log(`Setting unreadable key=${key} error_type=${errorType(exc)}`, "info", { target: LOG_TARGET });
    return null;
  }
}

/**
 * Whether a JOINED or LEFT announcement posts for an agent with this agents.role.
 *
 * Reviewers use the reviewers key; every other role uses the specialists key. Any failure to read
 * the setting falls back to the declared default for that key.
 */
export async function presenceAnnouncementEnabled(role: string | null | undefined, conn: HostConnection): Promise<boolean> {
  const key = role === "reviewer" ? PRESENCE_REVIEWERS_KEY : PRESENCE_SPECIALISTS_KEY;
  const fallback = PRESENCE_ANNOUNCE_DEFAULTS[key]!;
  const found = await readSetting(conn, key);
  if (found === null) {
    log(
      `Presence setting unreadable, using default key=${key} default=${fallback ? "True" : "False"}`,
      "info",
      { target: LOG_TARGET },
    );
    return fallback;
  }
  return Boolean(found.value);
}

/** Whether text is a legal template under the definition's own validation pattern. */
function accepts(text: unknown, pattern: unknown): boolean {
  return typeof text === "string" && typeof pattern === "string" && text.length > 0
    && text.length <= MAX_TEMPLATE_CHARS && new RegExp(`^(?:${pattern})$`, "s").test(text);
}

/**
 * Single regex pass, so a value containing braces is never re-expanded; a placeholder with no
 * supplied value is left as written.
 */
function fill(text: string, values: Readonly<Record<string, unknown>>): string {
  return text.replace(PLACEHOLDER, (match, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : match));
}

/**
 * The text to emit for this event: the saved template with its placeholders filled in.
 *
 * The saved text is used only when it passes the definition's validation pattern; an unreadable or
 * invalid text falls back to the definition's default, then to the module's own default, so the
 * store can never stop an announcement from being written.
 */
async function render(conn: HostConnection, eventId: string, values: Readonly<Record<string, unknown>>): Promise<string> {
  const builtin = BUILTIN_TEXT[eventId]!;
  const found = await readSetting(conn, `${TEMPLATE_KEY_PREFIX}${eventId}`);
  if (found === null) {
    log(`Template unreadable, using default event_id=${eventId}`, "info", { target: LOG_TARGET });
    return fill(builtin, values);
  }
  const pattern = found.validation_regex;
  if (accepts(found.value, pattern)) return fill(found.value as string, values);
  log(`Template stored text is missing or invalid, using default event_id=${eventId}`, "warning", { target: LOG_TARGET });
  const fallback = found.default_value;
  return fill(accepts(fallback, pattern) ? (fallback as string) : builtin, values);
}

/**
 * The pre-typed joined and left topic texts, from the seeded template definitions.
 *
 * A row written before the typed lifecycle columns is recognised by its topic, which was the
 * rendered default text. The module's own defaults stand in when a definition is not readable.
 */
async function legacyTopics(conn: HostConnection, agentId: string, projectPath: string): Promise<[string, string]> {
  const keys = [`${TEMPLATE_KEY_PREFIX}${PRESENCE_JOINED}`, `${TEMPLATE_KEY_PREFIX}${PRESENCE_LEFT}`] as const;
  const stored: Record<string, string> = {};
  await conn.query(`SAVEPOINT ${SAVEPOINT}`);
  try {
    const selected = await conn.query("SELECT key, default_value FROM settings_definitions WHERE key IN ($1, $2)", [...keys]);
    await conn.query(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    for (const row of selected.rows) {
      if (typeof row["default_value"] === "string") stored[row["key"] as string] = row["default_value"];
    }
  } catch (exc: unknown) {
    // An unreadable store keeps the module's defaults.
    await conn.query(`ROLLBACK TO SAVEPOINT ${SAVEPOINT}`);
    await conn.query(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    log(`Presence legacy topics unreadable, using default texts error_type=${errorType(exc)}`, "info", { target: LOG_TARGET });
  }
  const values = { agent_id: agentId, project_path: projectPath };
  return [fill(stored[keys[0]] ?? PRESENCE_JOINED_TEXT, values), fill(stored[keys[1]] ?? PRESENCE_LEFT_TEXT, values)];
}

async function activeSessionId(conn: HostConnection, projectPath: string): Promise<unknown> {
  const selected = await conn.query(
    "SELECT session_id FROM co_op_sessions WHERE project_path = $1 AND status = 'active'",
    [projectPath],
  );
  return selected.rows[0] ? selected.rows[0]["session_id"] : null;
}

/**
 * Record one joined or left event for agent on conn, once per presence transition.
 *
 * The newest recorded event decides whether the transition already happened; a repeat writes
 * nothing. Visibility is a control, not the record: the event row is written either way, and a
 * suppressed announcement is stored hidden so the lifecycle record survives without appearing in
 * the thread. Reserved system agents and agents with no project (or /system) are never announced.
 * A failure propagates so the caller's transaction rolls back with it.
 */
export async function announcePresence(
  conn: HostConnection,
  agent: Row,
  joined: boolean,
  provenance: Provenance | null = null,
): Promise<void> {
  const projectPath = agent["project_path"] as string;
  const agentId = agent["agent_id"] as string;
  if (!projectPath || projectPath === "/system" || Object.hasOwn(reservedAgents(), agentId)) return;
  const transition = joined ? "joined" : "left";
  const eventId = joined ? PRESENCE_JOINED : PRESENCE_LEFT;
  const record = presenceProvenance(agent, joined, provenance);
  if (joined && provenance === null) {
    // The reservation is the launch record: the launcher writes who requested this generation and
    // through which mechanism before the client starts. A schema that predates the provenance
    // columns returns no such keys, and the join stays truthfully unknown.
    const launch = await getAgentInstanceReservation(agentId, true, { conn });
    if (launch) {
      record.initiated_by = (launch["launched_by"] as string | null | undefined) ?? null;
      record.mechanism = (launch["launch_mechanism"] as string | null | undefined) ?? null;
      record.operation_id = (launch["launch_operation_id"] as string | null | undefined) ?? null;
    }
  }
  const announce = await presenceAnnouncementEnabled(agent["role"] as string | null | undefined, conn);
  let base = await render(conn, eventId, { agent_id: agentId, project_path: projectPath });
  if (!base.includes(projectPath)) base = `${base} Project: ${projectPath}.`;
  const subject = `${base}${presenceNote(joined, record)}`;
  const [legacyJoined, legacyLeft] = await legacyTopics(conn, agentId, projectPath);
  log(
    `Presence event requested agent_id=${agentId} project_path=${projectPath} `
    + `transition=${transition} announce=${announce ? "True" : "False"}`,
    "verbose",
    { target: LOG_TARGET },
  );
  let messageId: unknown;
  try {
    const selected = await conn.query(
      `SELECT topic, lifecycle_event FROM thread_messages
               WHERE project_path = $1 AND caused_by_agent_id = $2
                 AND sender_id = 'synapse-system'
                 AND (topic IN ('agent.joined', 'agent.left', $3, $4) OR lifecycle_event IS NOT NULL)
               ORDER BY message_id DESC LIMIT 1`,
      [projectPath, agentId, legacyJoined, legacyLeft],
    );
    const previous = selected.rows[0] ?? null;
    if (joined === announcedPresent(previous, legacyJoined)) {
      log(`Presence event unchanged agent_id=${agentId} transition=${transition}`, "verbose", { target: LOG_TARGET });
      return;
    }
    const inserted = await conn.query(
      `INSERT INTO thread_messages
                   (project_path, sender_id, kind, topic, body, status, session_id, created_at,
                    caused_by_agent_id, hidden, lifecycle_event, lifecycle_outcome,
                    lifecycle_initiator, lifecycle_mechanism, lifecycle_operation_id,
                    lifecycle_reason)
               VALUES ($1, 'synapse-system', 'announcement', $2, $3, 'info', $4, NOW(), $5,
                       $6, $7, $8, $9, $10, $11, $12)
               RETURNING message_id`,
      [
        projectPath, subject, subject, await activeSessionId(conn, projectPath), agentId, !announce,
        record.event, record.outcome, record.initiated_by, record.mechanism, record.operation_id, record.reason,
      ],
    );
    messageId = inserted.rows[0]!["message_id"];
    if (announce) {
      await notifyEvent(conn, "thread.message.created", projectPath, {
        message_id: Number(messageId),
        source_agent_id: SENDER,
      });
    }
  } catch (exc: unknown) {
    log(
      `Presence event failed agent_id=${agentId} project_path=${projectPath} `
      + `transition=${transition} error_type=${errorType(exc)}`,
      "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  log(
    `Agent presence ${transition} staged agent_id=${agentId} project_path=${projectPath} `
    + `message_id=${String(messageId)} announced=${announce ? "True" : "False"}`,
    "info",
    { target: LOG_TARGET },
  );
}

export interface RecordDepartureOptions {
  readonly provenance?: Provenance | null;
  readonly defaultOutcome?: string;
}

/**
 * Record one departure for agentId when its stored presence says it is present.
 *
 * Runs in the transaction that is about to erase presence (the reservation-closing paths flip
 * agents.status and lifecycle right after), so the departure is recorded before that flip. The
 * leave record is the caller's observed provenance; otherwise the reservation's relief intent
 * (looked up on conn when the caller supplies no reservation); otherwise the observed
 * defaultOutcome. A missing actor stays unknown; it is never guessed from the process that
 * happened to close the reservation.
 */
export async function recordDeparture(
  conn: HostConnection,
  agentId: string,
  reservation: Row | null = null,
  options: RecordDepartureOptions = {},
): Promise<void> {
  const existing = await lockedPresence(conn, agentId);
  if (existing === null || !storedPresent(existing)) return;
  let leave: Provenance | null = options.provenance ?? null;
  if (leave === null) {
    const resolved = reservation ?? await getAgentInstanceReservation(agentId, true, { conn });
    leave = reliefProvenance(resolved, options.defaultOutcome ?? "departed");
  }
  await announcePresence(conn, existing, false, leave);
}

/**
 * Record the departure of a present agent and flip it offline and inactive on conn.
 *
 * The default transition of a closed host binding: archived and deregistered agents keep their
 * lifecycle, any other agent becomes inactive, and the heartbeat is not refreshed. Resolves the
 * number of agents rows updated.
 */
export async function markAgentOffline(conn: HostConnection, agentId: string): Promise<number> {
  log(`Presence departure requested agent_id=${agentId} archive=False inactive=True`, "info", { target: LOG_TARGET });
  let affected: number;
  try {
    await recordDeparture(conn, agentId);
    const updated = await conn.query(
      `UPDATE agents SET status = 'offline',
                   lifecycle = CASE
                       WHEN lifecycle NOT IN ('archived', 'deregistered') THEN 'inactive'
                       ELSE lifecycle
                   END
               WHERE agent_id = $1`,
      [agentId],
    );
    affected = updated.rowCount ?? 0;
  } catch (exc: unknown) {
    log(
      `Presence departure failed agent_id=${agentId} archive=False inactive=True error_type=${errorType(exc)}`,
      "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  log(
    `Presence departure committed agent_id=${agentId} archive=False inactive=True affected=${affected}`,
    "info",
    { target: LOG_TARGET },
  );
  return affected;
}
