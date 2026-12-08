/**
 * secret-client.ts - one physical PostgreSQL connection opened from a stored credential NAME.
 *
 * The port of py/pypostgres/postgres.py SecretConnection. The stored name is the only accepted
 * source: the DSN is revealed through tssecrets inside connectSecretClient, handed to the driver
 * and dropped, and no caller can pass one. Every failure on the way (the credential store, the
 * DSN text, the network, the server) is sanitized to DatabaseConnectError before it reaches a
 * caller or a pool, with the exception class and the SQLSTATE or native code in the log and
 * nothing else.
 */
import pg from "pg";
import type { PostgresSettings } from "./settings.js";
/** What a connection is for; it names the connection in pg_stat_activity. */
export type ConnectionRole = "pool" | "identity" | "listen";
/**
 * process-name, pid and role, cut to PostgreSQL's 63 character limit, so pg_stat_activity shows
 * which process owns a connection. A PGAPPNAME the launcher set wins and is returned unchanged.
 */
export declare function applicationName(role: ConnectionRole): string;
export interface SecretClientRequest {
    readonly secretName: string;
    readonly role: ConnectionRole;
    readonly settings: PostgresSettings;
    /** True for a pooled connection, which carries the statement timeout as a server option. */
    readonly statementTimeout: boolean;
}
/** Open and return one connected client, or throw DatabaseConnectError. */
export declare function connectSecretClient(request: SecretClientRequest): Promise<pg.Client>;
