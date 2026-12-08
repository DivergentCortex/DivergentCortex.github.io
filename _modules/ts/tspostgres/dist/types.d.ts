/**
 * types.ts - the connection shapes tspostgres hands to a caller.
 *
 * They are the shapes tsidentity's host contract names (HostConnection, AtomicWrite, ConnectFn,
 * ListenerConnection), declared here structurally so tspostgres imports nothing from tsidentity
 * and either module can be consumed alone. A value of these types is assignable to the tsidentity
 * type of the same shape.
 */
/** One result row keyed by SQL column name, with no case conversion or alias mapping. */
export type Row = Record<string, unknown>;
/** The rows and the affected-row count of one statement. */
export interface QueryResult {
    readonly rows: Row[];
    readonly rowCount: number | null;
}
/** A transactional connection. Placeholders are positional ($1, $2, ...). */
export interface Connection {
    query(text: string, values?: readonly unknown[]): Promise<QueryResult>;
}
/**
 * Run `work` inside one transaction on one connection: commit when it resolves, roll back and
 * rethrow the original error when it throws. A nested call in the same async context joins the
 * outer transaction, and the outermost block alone commits or rolls back.
 */
export type AtomicWrite = <T>(work: (conn: Connection) => Promise<T>) => Promise<T>;
/** A notification delivered on a LISTEN connection. */
export interface ListenerNotification {
    readonly payload?: string;
}
/**
 * A direct autocommit connection for LISTEN, never pooled. node-postgres' Client satisfies this
 * shape, which is the shape tsidentity's listener consumes. Repeated end() is safe.
 */
export interface ListenerClient {
    query(text: string): Promise<unknown>;
    on(event: "notification", handler: (message: ListenerNotification) => void): unknown;
    on(event: "error", handler: (error: Error) => void): unknown;
    on(event: "end", handler: () => void): unknown;
    end(): Promise<void>;
}
/** A factory for a ListenerClient. */
export type ConnectFn = () => Promise<ListenerClient>;
