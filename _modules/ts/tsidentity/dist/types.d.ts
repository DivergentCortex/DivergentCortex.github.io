/**
 * The host contract. tsidentity opens no database or transport of its own: the host supplies a
 * Synapse connection (or an atomic-write wrapper) and a listener connect function, exactly as the
 * pyidentity host supplies conn / atomic_write / connect_fn.
 *
 * psycopg's conn.execute(sql, params).fetchone() has no Node counterpart; the Node PostgreSQL
 * client is node-postgres, so the host connection is its query() shape, and the listener is its
 * notification event stream instead of psycopg's conn.notifies() generator.
 */
/** One result row keyed by SQL column name (api-standards Rule 0). */
export type Row = Record<string, unknown>;
/** node-postgres query result: the rows and the affected-row count. */
export interface QueryResult {
    readonly rows: Row[];
    readonly rowCount: number | null;
}
/** A host Synapse connection. Placeholders are positional ($1, $2, ...). */
export interface HostConnection {
    query(text: string, values?: readonly unknown[]): Promise<QueryResult>;
}
/**
 * Port of the atomic_write context manager: run `work` inside one host transaction on the
 * connection it supplies. A callback replaces `with atomic_write() as c:` because JavaScript has
 * no context-manager protocol.
 */
export type AtomicWrite = <T>(work: (conn: HostConnection) => Promise<T>) => Promise<T>;
/** A notification delivered on the LISTEN connection. */
export interface ListenerNotification {
    readonly payload?: string;
}
/**
 * The dedicated LISTEN connection a host's connect function returns, already connected.
 * node-postgres Client satisfies this shape.
 */
export interface ListenerConnection {
    query(text: string): Promise<unknown>;
    on(event: "notification", handler: (message: ListenerNotification) => void): unknown;
    on(event: "error", handler: (error: Error) => void): unknown;
    on(event: "end", handler: () => void): unknown;
    end(): Promise<void>;
}
/** Host-owned factory for the dedicated LISTEN connection. */
export type ConnectFn = () => Promise<ListenerConnection>;
