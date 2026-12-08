/**
 * dsn.ts - turn a stored DSN into node-postgres client options, and nothing else.
 *
 * The DSN exists only inside the call that connects: resolveClientConfig is handed the revealed
 * text, returns a client config and keeps neither. Both libpq forms are accepted, because
 * psycopg accepts both and the stored value may be either: a postgresql:// URI, or keyword/value
 * text (host=... dbname=... user=...). Nothing here logs, and no failure message carries the text.
 */
import { parse } from "pg-connection-string";
import type { ClientConfig } from "pg";

/** libpq keyword to URI query or authority part. Unknown keywords are refused, never guessed. */
const KEYWORD_SLOTS: Readonly<Record<string, "host" | "port" | "database" | "user" | "password" | "query">> = {
  host: "host", hostaddr: "host", port: "port", dbname: "database", user: "user", password: "password",
  sslmode: "query", options: "query", application_name: "query", sslrootcert: "query", sslcert: "query", sslkey: "query",
  connect_timeout: "query",
};

export class DsnFormatError extends Error {
  constructor() {
    super("The stored database credential is not a PostgreSQL connection string.");
    this.name = "DsnFormatError";
  }
}

/** Split libpq keyword/value text into pairs. Values may be single-quoted with backslash escapes. */
function keywordPairs(text: string): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];
  let index = 0;
  const length = text.length;
  while (index < length) {
    while (index < length && /\s/.test(text[index] ?? "")) index += 1;
    if (index >= length) break;
    const equals = text.indexOf("=", index);
    if (equals < 0) throw new DsnFormatError();
    const key = text.slice(index, equals).trim();
    index = equals + 1;
    while (index < length && /\s/.test(text[index] ?? "")) index += 1;
    let value = "";
    if (text[index] === "'") {
      index += 1;
      for (;;) {
        if (index >= length) throw new DsnFormatError();
        const char = text[index] ?? "";
        if (char === "\\") {
          value += text[index + 1] ?? "";
          index += 2;
        } else if (char === "'") {
          index += 1;
          break;
        } else {
          value += char;
          index += 1;
        }
      }
    } else {
      while (index < length && !/\s/.test(text[index] ?? "")) {
        if (text[index] === "\\") {
          value += text[index + 1] ?? "";
          index += 2;
        } else {
          value += text[index];
          index += 1;
        }
      }
    }
    if (key === "") throw new DsnFormatError();
    pairs.push([key, value]);
  }
  return pairs;
}

/** Rebuild keyword/value text as a URI so one parser serves both stored forms. */
function keywordToUri(text: string): string {
  const slots: Record<string, string> = {};
  const query: string[] = [];
  for (const [key, value] of keywordPairs(text)) {
    const slot = KEYWORD_SLOTS[key];
    if (slot === undefined) throw new DsnFormatError();
    if (slot === "query") query.push(`${key}=${encodeURIComponent(value)}`);
    else slots[slot] = value;
  }
  const userInfo = slots["user"] !== undefined
    ? `${encodeURIComponent(slots["user"])}${slots["password"] !== undefined ? `:${encodeURIComponent(slots["password"])}` : ""}@`
    : "";
  const host = slots["host"] !== undefined ? encodeURIComponent(slots["host"]) : "";
  const port = slots["port"] !== undefined ? `:${slots["port"]}` : "";
  const database = slots["database"] !== undefined ? `/${encodeURIComponent(slots["database"])}` : "";
  return `postgresql://${userInfo}${host}${port}${database}${query.length > 0 ? `?${query.join("&")}` : ""}`;
}

export interface ClientOverrides {
  /** Shown in pg_stat_activity; the keyword replaces any value in the stored DSN, as psycopg does. */
  readonly applicationName: string;
  /** Server options added to the DSN's own (a stored search_path survives), e.g. -c statement_timeout=N. */
  readonly options?: string;
  readonly connectTimeoutMs: number;
}

/**
 * The node-postgres client config for one connection: the stored DSN's settings with the caller's
 * overrides applied. The result holds the credential and must go straight to `new Client(...)`.
 */
export function resolveClientConfig(dsn: string, overrides: ClientOverrides): ClientConfig {
  const trimmed = dsn.trim();
  if (trimmed === "") throw new DsnFormatError();
  const uri = /^postgres(?:ql)?:\/\//i.test(trimmed) ? trimmed : keywordToUri(trimmed);
  const parsed = parse(uri);
  const options = [parsed.options, overrides.options].filter((part): part is string => typeof part === "string" && part !== "").join(" ");
  const port = parsed.port === undefined || parsed.port === null || parsed.port === "" ? undefined : Number(parsed.port);
  const config: ClientConfig = {
    ...(parsed.host !== null && parsed.host !== undefined ? { host: parsed.host } : {}),
    ...(port !== undefined && Number.isInteger(port) ? { port } : {}),
    ...(parsed.user !== undefined ? { user: parsed.user } : {}),
    ...(parsed.password !== undefined ? { password: parsed.password } : {}),
    ...(parsed.database !== undefined && parsed.database !== null ? { database: parsed.database } : {}),
    ...(parsed.ssl !== undefined ? { ssl: parsed.ssl as ClientConfig["ssl"] } : {}),
    application_name: overrides.applicationName,
    connectionTimeoutMillis: overrides.connectTimeoutMs,
    keepAlive: true,
    ...(options !== "" ? { options } : {}),
  };
  return config;
}
